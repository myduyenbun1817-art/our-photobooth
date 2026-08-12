import { useEffect, useRef, useState } from 'react'
import './App.css'

function App() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const [started, setStarted] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [theme, setTheme] = useState('/backgrounds/theme1.jpg')
  const [cameraSize, setCameraSize] = useState('medium')
  const [countdown, setCountdown] = useState(null)

  // 4 ảnh chụp
  const [photos, setPhotos] = useState([])

  // Ảnh strip cuối cùng
  const [photoStrip, setPhotoStrip] = useState(null)

  const themes = [
    {
      name: 'Theme 1',
      image: '/backgrounds/theme1.jpg',
    },
    {
      name: 'Theme 2',
      image: '/backgrounds/theme2.jpg',
    },
    {
      name: 'Theme 3',
      image: '/backgrounds/theme3.jpg',
    },
    {
      name: 'Theme 4',
      image: '/backgrounds/theme4.jpg',
    },
  ]

  // =========================
  // START CAMERA
  // =========================

  const startCamera = async () => {
    setCameraError('')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      })

      streamRef.current = stream
      setStarted(true)

      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (error) {
      console.error(error)

      setCameraError(
        'Không thể truy cập camera. Hãy cho phép trình duyệt sử dụng camera rồi thử lại.'
      )
    }
  }

  // =========================
  // STOP CAMERA
  // =========================

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => track.stop())
      }
    }
  }, [])

  // =========================
  // ATTACH CAMERA
  // =========================

  useEffect(() => {
    if (
      started &&
      videoRef.current &&
      streamRef.current
    ) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [started])

  // =========================
  // TAKE PHOTO
  // =========================

  const takePhoto = () => {
    if (!videoRef.current) return

    // Đủ 4 ảnh thì không chụp thêm
    if (photos.length >= 4) return

    let number = 3

    setCountdown(number)

    const timer = setInterval(() => {
      number -= 1

      if (number > 0) {
        setCountdown(number)
      } else {
        clearInterval(timer)
        setCountdown(null)

        captureImage()
      }
    }, 1000)
  }

  // =========================
  // CAPTURE IMAGE
  // =========================

  const captureImage = () => {
    const video = videoRef.current

    if (!video) return

    const canvas = document.createElement('canvas')

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const context = canvas.getContext('2d')

    // Mirror selfie
    context.translate(canvas.width, 0)
    context.scale(-1, 1)

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    )

    const image = canvas.toDataURL('image/png')

    setPhotos((previousPhotos) => {
      const newPhotos = [
        ...previousPhotos,
        image,
      ]

      // Khi đủ 4 ảnh → tạo strip
      if (newPhotos.length === 4) {
        setTimeout(() => {
          createPhotoStrip(newPhotos)
        }, 100)
      }

      return newPhotos
    })
  }

  // =========================
  // CREATE PHOTO STRIP
  // =========================

  const createPhotoStrip = (photoList) => {
    if (photoList.length !== 4) return

    const loadedImages = []
    let loadedCount = 0

    photoList.forEach((photo) => {
      const image = new Image()

      image.onload = () => {
        loadedImages.push(image)
        loadedCount += 1

        if (loadedCount === 4) {
          const photoWidth = loadedImages[0].width
          const photoHeight = loadedImages[0].height

          // Kích thước strip
          const stripWidth = 700
          const imageWidth = 620
          const imageHeight =
            Math.round(
              imageWidth *
              (photoHeight / photoWidth)
            )

          const padding = 40
          const gap = 18
          const headerHeight = 100
          const footerHeight = 90

          const stripHeight =
            headerHeight +
            padding +
            imageHeight * 4 +
            gap * 3 +
            footerHeight +
            padding

          const canvas =
            document.createElement('canvas')

          canvas.width = stripWidth
          canvas.height = stripHeight

          const ctx = canvas.getContext('2d')

          // =========================
          // STRIP BACKGROUND
          // =========================

          ctx.fillStyle = '#fff8f5'

          ctx.fillRect(
            0,
            0,
            stripWidth,
            stripHeight
          )

          // =========================
          // HEADER
          // =========================

          ctx.fillStyle = '#70434b'

          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'

          ctx.font =
            'bold 30px Georgia'

          ctx.fillText(
            'OUR LITTLE PHOTOBOOTH',
            stripWidth / 2,
            headerHeight / 2
          )

          // =========================
          // 4 PHOTOS
          // =========================

          let y =
            headerHeight + padding

          loadedImages.forEach((image) => {
            const x =
              (stripWidth - imageWidth) / 2

            ctx.drawImage(
              image,
              x,
              y,
              imageWidth,
              imageHeight
            )

            y += imageHeight + gap
          })

          // =========================
          // FOOTER
          // =========================

          ctx.fillStyle = '#70434b'

          ctx.font =
            'italic 24px Georgia'

          ctx.fillText(
            '♡ together, always ♡',
            stripWidth / 2,
            stripHeight - footerHeight / 2
          )

          const finalImage =
            canvas.toDataURL('image/png')

          setPhotoStrip(finalImage)
        }
      }

      image.src = photo
    })
  }

  // =========================
  // DOWNLOAD STRIP
  // =========================

  const downloadPhotoStrip = () => {
    if (!photoStrip) return

    const link =
      document.createElement('a')

    link.href = photoStrip

    link.download =
      'our-little-photobooth.png'

    link.click()
  }

  // =========================
  // RESET
  // =========================

  const resetPhotos = () => {
    setPhotos([])
    setPhotoStrip(null)
    setCountdown(null)
  }

  return (
    <div className="app">

      {/* =========================
          HEADER
      ========================= */}

      <header className="header">

        <div className="small-hearts">
          ♡ ✦ ♡
        </div>

        <h1>
          OUR LITTLE PHOTOBOOTH
        </h1>

        <p>
          Take cute photos together,
          <br />
          even when we're far apart.
        </p>

      </header>


      {/* =========================
          MAIN
      ========================= */}

      <main className="main-container">

        {/* =========================
            PHOTO FRAME
        ========================= */}

        <div className="photobooth-stage">

          <div
            className={`photo-frame size-${cameraSize}`}
          >

            {/* BACKGROUND */}

            <img
              src={theme}
              alt=""
              className="photobooth-background"
            />

            <div className="background-overlay" />


            {/* CONTENT */}

            <div className="photobooth-content">

              {/* YOUR CAMERA */}

              <div className="camera-wrapper">

                {!started ? (

                  <div className="camera-placeholder">

                    <div className="camera-symbol">
                      📷
                    </div>

                    <h2>
                      Your camera
                    </h2>

                    <p>
                      Click Start Photo Booth
                      <br />
                      to turn on your camera.
                    </p>

                  </div>

                ) : (

                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="camera-video"
                  />

                )}

                <div className="camera-name">
                  YOU ♡
                </div>

              </div>


              {/* PARTNER */}

              <div className="camera-wrapper">

                <div className="camera-placeholder">

                  <div className="partner-symbol">
                    ♡
                  </div>

                  <h2>
                    Your partner
                  </h2>

                  <p>
                    Your partner's camera
                    <br />
                    will appear here.
                  </p>

                </div>

                <div className="camera-name">
                  PARTNER ♡
                </div>

              </div>

            </div>


            {/* COUNTDOWN */}

            {countdown !== null && (
              <div className="countdown">
                {countdown}
              </div>
            )}

          </div>

        </div>


        {/* =========================
            ERROR
        ========================= */}

        {cameraError && (
          <div className="error-message">
            {cameraError}
          </div>
        )}


        {/* =========================
            CONTROLS
        ========================= */}

        <div className="controls-panel">

          {!started ? (

            <button
              className="start-button"
              onClick={startCamera}
            >
              ♡ Start Photo Booth
            </button>

          ) : (

            <div className="camera-controls">

              <button
                className="capture-button"
                onClick={takePhoto}
                disabled={
                  countdown !== null ||
                  photos.length >= 4
                }
              >
                📸{' '}
                {photos.length < 4
                  ? `Take Photo ${photos.length + 1}/4`
                  : '4 Photos Complete'}
              </button>

            </div>

          )}

        </div>


        {/* =========================
            PHOTO PROGRESS
        ========================= */}

        {started && (

          <section className="control-section">

            <h3>
              Your photos
            </h3>

            <p>
              {photos.length}/4 photos taken
            </p>

            <div
              className="photo-thumbnails"
            >

              {[0, 1, 2, 3].map(
                (index) => (

                  <div
                    key={index}
                    className="photo-thumbnail"
                  >

                    {photos[index] ? (

                      <img
                        src={photos[index]}
                        alt={`Photo ${index + 1}`}
                      />

                    ) : (

                      <span>
                        {index + 1}
                      </span>

                    )}

                  </div>

                )
              )}

            </div>

          </section>

        )}


        {/* =========================
            CAMERA SIZE
        ========================= */}

        <section className="control-section">

          <h3>
            Camera size
          </h3>

          <p>
            Choose the size of your photobooth.
          </p>

          <div className="size-buttons">

            <button
              className={
                cameraSize === 'small'
                  ? 'size-button active'
                  : 'size-button'
              }
              onClick={() =>
                setCameraSize('small')
              }
            >
              <span>♡</span>
              Small
            </button>

            <button
              className={
                cameraSize === 'medium'
                  ? 'size-button active'
                  : 'size-button'
              }
              onClick={() =>
                setCameraSize('medium')
              }
            >
              <span>♡</span>
              Medium
            </button>

            <button
              className={
                cameraSize === 'large'
                  ? 'size-button active'
                  : 'size-button'
              }
              onClick={() =>
                setCameraSize('large')
              }
            >
              <span>♡</span>
              Large
            </button>

          </div>

        </section>


        {/* =========================
            THEMES
        ========================= */}

        <section className="control-section">

          <h3>
            Backgrounds
          </h3>

          <p>
            Choose your mood ♡
          </p>

          <div className="theme-grid">

            {themes.map((item) => (

              <button
                key={item.name}
                className={
                  theme === item.image
                    ? 'theme-card selected'
                    : 'theme-card'
                }
                onClick={() =>
                  setTheme(item.image)
                }
              >

                <img
                  src={item.image}
                  alt={item.name}
                />

                <span>
                  {item.name}
                </span>

              </button>

            ))}

          </div>

        </section>


        {/* =========================
            PHOTO STRIP RESULT
        ========================= */}

        {photoStrip && (

          <section className="result-section">

            <h2>
              ✦ Our Photo Strip ✦
            </h2>

            <img
              src={photoStrip}
              alt="Our photobooth strip"
              className="result-photo"
            />

            <div>

              <button
                className="download-button"
                onClick={downloadPhotoStrip}
              >
                ↓ Save Photo Strip
              </button>

              <button
                className="retake-button"
                onClick={resetPhotos}
              >
                ↻ Take Again
              </button>

            </div>

          </section>

        )}

      </main>


      {/* =========================
          FOOTER
      ========================= */}

      <footer>
        Made with ♡ for two people, two places.
      </footer>

    </div>
  )
}

export default App