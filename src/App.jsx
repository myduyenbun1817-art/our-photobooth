import { useEffect, useRef, useState } from 'react'
import { Peer } from 'peerjs'
import './App.css'

function App() {
  // =========================
  // CAMERA
  // =========================

  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)

  const localStreamRef = useRef(null)
  const peerRef = useRef(null)
  const connectionRef = useRef(null)

  // =========================
  // APP STATE
  // =========================

  const [started, setStarted] = useState(false)

  const [cameraError, setCameraError] = useState('')

  const [myPeerId, setMyPeerId] = useState('')

  const [partnerId, setPartnerId] = useState('')

  const [partnerConnected, setPartnerConnected] = useState(false)

  const [status, setStatus] = useState(
    'Hãy bật camera để bắt đầu.'
  )

  const [countdown, setCountdown] = useState(null)

  const [photos, setPhotos] = useState([])

  const [theme, setTheme] = useState(
    '/backgrounds/theme1.jpg'
  )

  const [cameraSize, setCameraSize] = useState('medium')

  const [selectedFrame, setSelectedFrame] = useState(null)

  // =========================
  // THEMES
  // =========================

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
  // FRAMES
  // =========================
  //
  // Nếu hiện tại bạn chưa có frame,
  // để mảng này rỗng.
  //
  // Sau này nếu có:
  //
  // /public/frames/frame1.png
  // /public/frames/frame2.png
  // ...
  //
  // chỉ cần thêm vào đây.
  //

  const frames = [
    {
      name: 'Frame 1',
      image: '/frames/frame1.png',
    },
    {
      name: 'Frame 2',
      image: '/frames/frame2.png',
    },
    {
      name: 'Frame 3',
      image: '/frames/frame3.png',
    },
    {
      name: 'Frame 4',
      image: '/frames/frame4.png',
    },
  ]

  // =========================
  // START CAMERA + PEER
  // =========================

  const startCamera = async () => {
    setCameraError('')

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            width: {
              ideal: 1280,
            },

            height: {
              ideal: 720,
            },

            facingMode: 'user',
          },

          audio: false,
        })

      localStreamRef.current = stream

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }

      // =========================
      // CREATE PEER
      // =========================

      const peer = new Peer()

      peerRef.current = peer

      peer.on('open', (id) => {
        console.log('My Peer ID:', id)

        setMyPeerId(id)

        setStatus(
          'Camera đã bật. Gửi mã này cho người yêu ❤️'
        )
      })

      // =========================
      // RECEIVE CONNECTION
      // =========================

      peer.on('connection', (connection) => {
        console.log(
          'Partner connected:',
          connection.peer
        )

        connectionRef.current = connection

        setPartnerId(connection.peer)

        setupDataConnection(connection)
      })

      // =========================
      // RECEIVE VIDEO CALL
      // =========================

      peer.on('call', (call) => {
        console.log('Incoming video call')

        call.answer(stream)

        call.on('stream', (remoteStream) => {
          console.log('Received partner stream')

          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject =
              remoteStream
          }

          setPartnerConnected(true)

          setStatus(
            'Hai bạn đã kết nối với nhau ❤️'
          )
        })
      })

      peer.on('error', (error) => {
        console.error('Peer error:', error)

        setCameraError(
          'Không thể kết nối hai máy. Hãy kiểm tra mã phòng và thử lại.'
        )
      })

      setStarted(true)
    } catch (error) {
      console.error(error)

      setCameraError(
        'Không thể truy cập camera. Hãy cho phép Safari sử dụng camera rồi thử lại.'
      )
    }
  }

  // =========================
  // DATA CONNECTION
  // =========================

  const setupDataConnection = (connection) => {
    connection.on('open', () => {
      console.log('Data connection opened')

      setPartnerConnected(true)

      setStatus(
        'Hai bạn đã kết nối với nhau ❤️'
      )
    })

    connection.on('data', (data) => {
      console.log('Received data:', data)

      if (!data) return

      // Partner asks us to capture
      if (data.type === 'capture-request') {
        captureImage(false)
      }

      // Partner sends final photo
      if (data.type === 'photo') {
        setPhotos((currentPhotos) => {
          if (currentPhotos.length >= 4) {
            return currentPhotos
          }

          return [
            ...currentPhotos,
            data.image,
          ]
        })
      }

      // Partner resets photos
      if (data.type === 'reset') {
        setPhotos([])
        setSelectedFrame(null)
      }
    })

    connection.on('close', () => {
      setPartnerConnected(false)

      setStatus(
        'Người yêu đã ngắt kết nối.'
      )
    })
  }

  // =========================
  // CONNECT TO PARTNER
  // =========================

  const connectToPartner = () => {
    if (!peerRef.current) {
      setCameraError(
        'Hãy bật camera trước.'
      )

      return
    }

    if (!partnerId.trim()) {
      setCameraError(
        'Hãy nhập mã của người yêu.'
      )

      return
    }

    if (partnerId === myPeerId) {
      setCameraError(
        'Không thể kết nối với chính mình.'
      )

      return
    }

    setCameraError('')

    const connection =
      peerRef.current.connect(
        partnerId.trim()
      )

    connectionRef.current = connection

    setupDataConnection(connection)

    // =========================
    // START VIDEO CALL
    // =========================

    if (localStreamRef.current) {
      const call =
        peerRef.current.call(
          partnerId.trim(),
          localStreamRef.current
        )

      call.on('stream', (remoteStream) => {
        console.log(
          'Partner video received'
        )

        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject =
            remoteStream
        }

        setPartnerConnected(true)

        setStatus(
          'Hai bạn đã kết nối với nhau ❤️'
        )
      })

      call.on('close', () => {
        setPartnerConnected(false)
      })
    }
  }

  // =========================
  // COPY ROOM CODE
  // =========================

  const copyRoomCode = async () => {
    if (!myPeerId) return

    try {
      await navigator.clipboard.writeText(
        myPeerId
      )

      setStatus(
        'Đã copy mã phòng ❤️'
      )
    } catch {
      setStatus(
        'Hãy copy mã phòng thủ công.'
      )
    }
  }

  // =========================
  // TAKE PHOTO
  // =========================

  const takePhoto = () => {
    if (!started) return

    if (photos.length >= 4) {
      return
    }

    if (countdown !== null) {
      return
    }

    let number = 3

    setCountdown(number)

    const timer = setInterval(() => {
      number -= 1

      if (number > 0) {
        setCountdown(number)
      } else {
        clearInterval(timer)

        setCountdown(null)

        // Tell partner to capture too
        if (
          connectionRef.current &&
          partnerConnected
        ) {
          connectionRef.current.send({
            type: 'capture-request',
          })
        }

        // Capture our side
        captureImage(true)
      }
    }, 1000)
  }

  // =========================
  // CAPTURE IMAGE
  // =========================

  const captureImage = (sendToPartner) => {
    const localVideo =
      localVideoRef.current

    const remoteVideo =
      remoteVideoRef.current

    if (!localVideo) return

    // =========================
    // PHOTO SIZE
    // =========================

    const width = 1200
    const height = 800

    const canvas =
      document.createElement('canvas')

    canvas.width = width
    canvas.height = height

    const context =
      canvas.getContext('2d')

    if (!context) return

    // =========================
    // BACKGROUND
    // =========================

    context.fillStyle = '#f8eee9'

    context.fillRect(
      0,
      0,
      width,
      height
    )

    // =========================
    // LEFT CAMERA
    // =========================

    const halfWidth =
      width / 2

    context.save()

    context.translate(
      halfWidth,
      0
    )

    context.scale(-1, 1)

    context.drawImage(
      localVideo,
      0,
      0,
      halfWidth,
      height
    )

    context.restore()

    // =========================
    // RIGHT CAMERA
    // =========================

    if (
      remoteVideo &&
      remoteVideo.readyState >= 2
    ) {
      context.save()

      context.drawImage(
        remoteVideo,
        halfWidth,
        0,
        halfWidth,
        height
      )

      context.restore()
    } else {
      // Partner unavailable
      context.fillStyle =
        '#ead2d4'

      context.fillRect(
        halfWidth,
        0,
        halfWidth,
        height
      )

      context.fillStyle =
        '#71434b'

      context.font =
        '32px Georgia'

      context.textAlign =
        'center'

      context.fillText(
        'Partner',
        halfWidth +
          halfWidth / 2,
        height / 2
      )
    }

    // =========================
    // BORDER
    // =========================

    context.strokeStyle =
      '#ffffff'

    context.lineWidth = 12

    context.strokeRect(
      6,
      6,
      width - 12,
      height - 12
    )

    // =========================
    // CONVERT TO IMAGE
    // =========================

    const image =
      canvas.toDataURL(
        'image/jpeg',
        0.88
      )

    // =========================
    // ADD PHOTO LOCALLY
    // =========================

    setPhotos((currentPhotos) => {
      if (currentPhotos.length >= 4) {
        return currentPhotos
      }

      return [
        ...currentPhotos,
        image,
      ]
    })

    // =========================
    // SEND SAME PHOTO TO PARTNER
    // =========================

    if (
      sendToPartner &&
      connectionRef.current &&
      partnerConnected
    ) {
      connectionRef.current.send({
        type: 'photo',
        image,
      })
    }
  }

  // =========================
  // RESET
  // =========================

  const resetPhotos = () => {
    setPhotos([])

    setSelectedFrame(null)

    if (
      connectionRef.current &&
      partnerConnected
    ) {
      connectionRef.current.send({
        type: 'reset',
      })
    }
  }

  // =========================
  // DOWNLOAD FINAL STRIP
  // =========================

  const downloadFinalPhoto = () => {
    if (photos.length !== 4) {
      return
    }

    const width = 700

    const photoHeight = 430

    const padding = 30

    const height =
      photoHeight * 4 +
      padding * 5

    const canvas =
      document.createElement('canvas')

    canvas.width = width
    canvas.height = height

    const context =
      canvas.getContext('2d')

    if (!context) return

    // Background
    context.fillStyle = '#ffffff'

    context.fillRect(
      0,
      0,
      width,
      height
    )

    let loaded = 0

    photos.forEach((photo, index) => {
      const image =
        new Image()

      image.onload = () => {
        const y =
          padding +
          index *
            (photoHeight + padding)

        context.drawImage(
          image,
          padding,
          y,
          width -
            padding * 2,
          photoHeight
        )

        loaded += 1

        if (loaded === 4) {
          // =========================
          // FRAME
          // =========================

          if (selectedFrame) {
            const frame =
              new Image()

            frame.onload = () => {
              context.drawImage(
                frame,
                0,
                0,
                width,
                height
              )

              saveCanvas(canvas)
            }

            frame.src =
              selectedFrame
          } else {
            saveCanvas(canvas)
          }
        }
      }

      image.src = photo
    })
  }

  // =========================
  // SAVE CANVAS
  // =========================

  const saveCanvas = (canvas) => {
    const link =
      document.createElement('a')

    link.download =
      'our-photobooth.png'

    link.href =
      canvas.toDataURL(
        'image/png'
      )

    link.click()
  }

  // =========================
  // CLEANUP
  // =========================

  useEffect(() => {
    return () => {
      if (localStreamRef.current) {
        localStreamRef.current
          .getTracks()
          .forEach((track) => {
            track.stop()
          })
      }

      if (peerRef.current) {
        peerRef.current.destroy()
      }
    }
  }, [])

  // =========================
  // UI
  // =========================

  return (
    <div className="app">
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

      <main className="main-container">

        {/* =====================
            ROOM
        ====================== */}

        <section className="room-section">

          {!started ? (
            <button
              className="start-button"
              onClick={startCamera}
            >
              ♡ Start Photo Booth
            </button>
          ) : (
            <>
              <div className="room-box">

                <h2>
                  Your room ❤️
                </h2>

                <p>
                  Gửi mã này cho người yêu:
                </p>

                <div className="room-code">
                  {myPeerId || 'Đang tạo...'}
                </div>

                <button
                  className="copy-button"
                  onClick={copyRoomCode}
                >
                  Copy room code
                </button>

                <div className="join-row">

                  <input
                    value={partnerId}
                    onChange={(event) =>
                      setPartnerId(
                        event.target.value
                      )
                    }
                    placeholder="Nhập mã của người yêu"
                  />

                  <button
                    onClick={
                      connectToPartner
                    }
                  >
                    Connect
                  </button>

                </div>

                <p className="status">
                  {status}
                </p>

              </div>
            </>
          )}

          {cameraError && (
            <div className="error-message">
              {cameraError}
            </div>
          )}

        </section>

        {/* =====================
            CAMERA
        ====================== */}

        {started && (
          <section className="photobooth-stage">

            <div
              className={`photo-frame size-${cameraSize}`}
              style={{
                backgroundImage:
                  `url(${theme})`,
              }}
            >

              <div className="background-overlay" />

              <div className="photobooth-content">

                {/* YOUR CAMERA */}

                <div className="camera-wrapper">

                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="camera-video"
                  />

                  <div className="camera-name">
                    YOU ♡
                  </div>

                </div>

                {/* PARTNER CAMERA */}

                <div className="camera-wrapper">

                  {partnerConnected ? (
                    <video
                      ref={remoteVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="camera-video"
                    />
                  ) : (
                    <div className="camera-placeholder">

                      <div className="partner-symbol">
                        ♡
                      </div>

                      <h2>
                        Your partner
                      </h2>

                      <p>
                        Gửi room code cho người yêu
                        <br />
                        để kết nối camera.
                      </p>

                    </div>
                  )}

                  <div className="camera-name">
                    PARTNER ♡
                  </div>

                </div>

              </div>

              {countdown !== null && (
                <div className="countdown">
                  {countdown}
                </div>
              )}

            </div>

          </section>
        )}

        {/* =====================
            CAMERA SIZE
        ====================== */}

        {started && (
          <section className="control-section">

            <h3>
              Camera size
            </h3>

            <p>
              Điều chỉnh kích thước khung camera.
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
                Large
              </button>

            </div>

          </section>
        )}

        {/* =====================
            THEMES
        ====================== */}

        <section className="control-section">

          <h3>
            Background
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

        {/* =====================
            TAKE PHOTO
        ====================== */}

        {started && (
          <section className="controls-panel">

            <div className="camera-controls">

              <button
                className="capture-button"
                onClick={takePhoto}
                disabled={
                  countdown !== null ||
                  photos.length >= 4
                }
              >
                📸
                {photos.length >= 4
                  ? ' Đã đủ 4 ảnh'
                  : ' Take Photo'}
              </button>

            </div>

            <p className="photo-counter">
              Đã chụp {photos.length}/4 ảnh
            </p>

          </section>
        )}

        {/* =====================
            FOUR PHOTOS
        ====================== */}

        {photos.length > 0 && (
          <section className="photos-section">

            <h2>
              ✦ Our Photos ✦
            </h2>

            <p>
              Các ảnh sẽ được giữ lại ở đây.
            </p>

            <div className="photo-previews">

              {photos.map(
                (photo, index) => (
                  <div
                    className="photo-preview"
                    key={`${index}-${photo.slice(
                      0,
                      20
                    )}`}
                  >

                    <img
                      src={photo}
                      alt={`Photo ${
                        index + 1
                      }`}
                    />

                    <span>
                      {index + 1}
                    </span>

                  </div>
                )
              )}

            </div>

            <div className="final-buttons">

              <button
                className="retake-button"
                onClick={resetPhotos}
              >
                ↻ Chụp lại
              </button>

            </div>

          </section>
        )}

        {/* =====================
            FRAME SELECTION
        ====================== */}

        {photos.length === 4 &&
          frames.length > 0 && (
            <section className="frame-section">

              <h2>
                ✦ Choose Your Frame ✦
              </h2>

              <p>
                Chọn khung cho 4 bức ảnh của hai bạn.
              </p>

              <div className="frame-grid">

                {frames.map((frame) => (
                  <button
                    key={frame.name}
                    className={
                      selectedFrame ===
                      frame.image
                        ? 'frame-card selected'
                        : 'frame-card'
                    }
                    onClick={() =>
                      setSelectedFrame(
                        frame.image
                      )
                    }
                  >

                    <img
                      src={frame.image}
                      alt={frame.name}
                    />

                    <span>
                      {frame.name}
                    </span>

                  </button>
                ))}

              </div>

            </section>
          )}

        {/* =====================
            FINAL PREVIEW
        ====================== */}

        {photos.length === 4 && (
          <section className="final-preview">

            <h3>
              ✦ Your Photobooth Strip ✦
            </h3>

            <div className="final-strip">

              {photos.map(
                (photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`Final ${
                      index + 1
                    }`}
                  />
                )
              )}

              {selectedFrame && (
                <img
                  className="frame-overlay"
                  src={selectedFrame}
                  alt=""
                />
              )}

            </div>

            <div className="final-buttons">

              <button
                className="download-button"
                onClick={
                  downloadFinalPhoto
                }
              >
                ↓ Save Final Photo
              </button>

              <button
                className="retake-button"
                onClick={resetPhotos}
              >
                ↻ Start Again
              </button>

            </div>

          </section>
        )}

      </main>

      <footer>
        Made with ♡ for two people,
        two places.
      </footer>
    </div>
  )
}

export default App