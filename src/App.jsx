import { useEffect, useRef, useState } from 'react'
import './App.css'

function App() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const [started, setStarted] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [theme, setTheme] = useState('/backgrounds/theme1.jpg')
  const [countdown, setCountdown] = useState(null)
  const [photo, setPhoto] = useState(null)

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

  // Start camera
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

  // Stop camera when leaving page
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  // Attach stream after the video element appears
  useEffect(() => {
    if (started && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [started])

  // Take photo
  const takePhoto = () => {
    if (!videoRef.current) return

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

  const captureImage = () => {
    const video = videoRef.current

    if (!video) return

    const canvas = document.createElement('canvas')

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const context = canvas.getContext('2d')

    // Mirror the photo so it feels like a selfie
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
    setPhoto(image)
  }

  // Download photo
  const downloadPhoto = () => {
    if (!photo) return

    const link = document.createElement('a')
    link.href = photo
    link.download = 'our-photobooth-photo.png'
    link.click()
  }

  return (
    <div
      className="app"
      style={{
        backgroundImage: `url(${theme})`,
      }}
    >
      <div className="overlay">

        {/* HEADER */}

        <header className="header">
          <div className="heart-decoration">
            ♡ ✦ ♡
          </div>

          <h1>OUR LITTLE PHOTOBOOTH</h1>

          <p>
            Take cute photos together,
            <br />
            even when we're far apart.
          </p>
        </header>

        {/* PHOTO AREA */}

        <main className="photobooth">

          <div className="photo-area">

            {/* YOUR CAMERA */}

            <div className="camera-box">
              {!started ? (
                <div className="camera-placeholder">
                  <div className="camera-icon">
                    📷
                  </div>

                  <h2>Your camera</h2>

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

              <div className="camera-label">
                YOU ♡
              </div>
            </div>

            {/* PARTNER CAMERA */}

            <div className="camera-box">
              <div className="camera-placeholder">

                <div className="partner-icon">
                  ♡
                </div>

                <h2>Your partner</h2>

                <p>
                  Your partner's camera
                  <br />
                  will appear here.
                </p>

              </div>

              <div className="camera-label">
                PARTNER ♡
              </div>
            </div>

          </div>

          {/* ERROR */}

          {cameraError && (
            <div className="error-message">
              {cameraError}
            </div>
          )}

          {/* START BUTTON */}

          {!started && (
            <button
              className="start-button"
              onClick={startCamera}
            >
              ♡ Start Photo Booth
            </button>
          )}

          {/* CAMERA CONTROLS */}

          {started && (
            <div className="camera-controls">

              <button
                className="capture-button"
                onClick={takePhoto}
                disabled={countdown !== null}
              >
                📸 Take Photo
              </button>

              {photo && (
                <button
                  className="download-button"
                  onClick={downloadPhoto}
                >
                  ↓ Save Photo
                </button>
              )}

            </div>
          )}

          {/* COUNTDOWN */}

          {countdown !== null && (
            <div className="countdown">
              {countdown}
            </div>
          )}

          {/* PHOTO RESULT */}

          {photo && (
            <div className="result">

              <h2>
                ✦ Our Photo ✦
              </h2>

              <img
                src={photo}
                alt="Our photobooth"
                className="result-photo"
              />

              <button
                className="retake-button"
                onClick={() => setPhoto(null)}
              >
                ↻ Take Again
              </button>

            </div>
          )}

          {/* THEMES */}

          <section className="theme-section">

            <p className="theme-title">
              Choose your mood ♡
            </p>

            <div className="theme-buttons">

              {themes.map((item) => (
                <button
                  key={item.name}
                  className={
                    theme === item.image
                      ? 'theme-button active'
                      : 'theme-button'
                  }
                  onClick={() => setTheme(item.image)}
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

        </main>

        <footer>
          Made with ♡ for two people, two places.
        </footer>

      </div>
    </div>
  )
}

export default App