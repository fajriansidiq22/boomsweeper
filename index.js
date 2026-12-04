// Untuk menyimpan elemen dengan id 'main' dari dokumen HTML
const mainDiv = document.getElementById('main')
const grid = document.getElementById('grid')

// Untuk menyimpan elemen dengan id 'grid' dari dokumen HTML
const pauseBtn = document.getElementById('pauseBtn')
const minesCountText = document.getElementById('minesCount')

// Objek MOUSE_BUTTONS berfungsi menyimpan nilai-nilai konstan untuk tombol mouse
const MOUSE_BUTTONS = {
  LEFT: 0,
  RIGHT: 2
}
// Objek FLAG_TYPES berfungsi menyimpan nilai-nilai konstan untuk jenis bendera pada permainan
const FLAG_TYPES = {
  OK: 1,
  DOUBT: 2
}

// Berfungsi untuk representasi dari setiap kotak
class Square {
  constructor({ }) {
    this.mine = false // memiliki bom atau tidak
    this.discovered = false // kotak sudah ditemukan atau belum
    this.adjacentMines = 0 // jumlah bom yang berdekatan dengan kotak
    this.flagType = undefined // menyimpan jenis bendera pada kotak
  }
}

// Untuk menyimpan elemen dari dokumen HTML yang akan menampilkan waktu
const appendSeconds = document.getElementById('seconds')
const appendMinutes = document.getElementById('minutes')
const appendHours = document.getElementById('hours')

// Untuk mengatur variabel-variabel awal pada permainan
const setInitialVariables = () => {
  stopped = false
  paused = false
  firstClick = true

  seconds = 0
  minutes = 0
  hours = 0

  nMines = 0
  nMinesDiscovered = 0

  pauseBtn.innerHTML = 'Pause'
  grid.style.visibility = 'visible'

  squares = []
  mines = [[]]

  totalMines = 2 * Math.floor(Math.sqrt(gridHeight * gridWidth)) // Menghitung jumlah bom berdasarkan rumus
  grid.innerHTML = ''
  grid.style["grid-template-columns"] = "auto ".repeat(gridWidth) // Mengatur sifat grid-template-columns pada elemen dengan id 'grid'
}

// Untuk mengisi grid dengan kotak-kotak permainan
const populateGrid = () => {
  for (let i = 0; i < gridHeight; i++) {
    mines[i] = []
    for (let j = 0; j < gridWidth; j++) {
      mines[i].push(new Square({})) // Membuat objek Square (kotak) dan menambahkannya ke array mines

      const square = document.createElement('div')
      square.className = 'square'

      square.addEventListener('mousedown', (event) => { // Digunakan untuk menerima klik pada kotak.
        switch (event.button) {

          case MOUSE_BUTTONS.LEFT:
            checkMine(i, j) // Memanggil fungsi checkMine saat klik kiri
            break;

          case MOUSE_BUTTONS.RIGHT:
            putFlag(i, j) // Memanggil fungsi checkMine saat klik kiri
          default:
            break;
        }
      })
      squares.push(square) // Menambahkan elemen square ke array squares
      grid.appendChild(square) // Menambahkan elemen square ke dalam elemen dengan id 'grid'
    }
  }
}

// Untuk menempatkan tambang secara acak di dalam grid permainan
const setMines = () => {
  let minesToPopulate = totalMines

  while (minesToPopulate > 0) {
    let i = Math.floor(Math.random() * gridHeight) // Menghasilkan indeks baris acak
    let j = Math.floor(Math.random() * gridWidth) // Menghasilkan indeks kolom acak

    if (!mines[i][j].mine) {
      mines[i][j].mine = true // Menandai kotak dengan tambang
      minesToPopulate-- // Mengurangi jumlah tambang yang perlu ditempatkan
    }
  }
}

// Untuk mengatur jumlah bom yang berdekatan untuk setiap kotak pada grid permainan
const setAdjancentMines = () => {
  for (let i = 0; i < mines.length; i++) {
    for (let j = 0; j < mines[i].length; j++) {
      if (!mines[i][j].mine) {
        let n = 0
        // Mengecek kotak yang berdekatan untuk mengetahui apakah ada bom di sekitarnya
        if ((i - 1 >= 0) && (j - 1 >= 0) && mines[i - 1][j - 1].mine) {
          n++
        }
        if ((i - 1 >= 0) && mines[i - 1][j].mine) {
          n++
        }
        if ((i - 1 >= 0) && (j + 1 < mines[i].length) && mines[i - 1][j + 1].mine) {
          n++
        }
        if ((j - 1 >= 0) && mines[i][j - 1].mine) {
          n++
        }
        if ((j + 1 < mines[i].length) && mines[i][j + 1].mine) {
          n++
        }
        if ((i + 1 < mines.length) && (j - 1 >= 0) && mines[i + 1][j - 1].mine) {
          n++
        }
        if ((i + 1) < mines.length && mines[i + 1][j].mine) {
          n++
        }
        if ((i + 1 < mines.length) && (j + 1 < mines[i].length) && mines[i + 1][j + 1].mine) {
          n++
        }

        mines[i][j].adjacentMines = n // Mengatur jumlah bom yang berdekatan pada kotak saat ini
      }
    }
  }
}

// Untuk mengecek apakah kotak yang diklik mengandung tambang atau tidak
const checkMine = (i, j) => {
  if (stopped || nMinesDiscovered === gridWidth * gridHeight - totalMines) {
    return;
  }

  if (firstClick) {
    firstClick = false;
    startTimer(); // Jika ini adalah klik pertama dalam permainan, maka akan dimulai penghitungan waktu
  }

  if (mines[i][j].flagType === FLAG_TYPES.OK) {
    return // Jika kotak sudah diberi tanda bendera, maka tidak dapat melakukan apa-apa
  }

  if (mines[i][j].mine) {
    blow() // Jika kotak mengandung bom, maka fungsi blow akan dipanggil
    playBlowSound(); // Membunyikan suara ledakan
    stopped = true // Menghentikan permainan
  } else {
    floodFill(i, j) // Jika kotak tidak mengandung bom, maka memanggil fungsi floodFill
    playOpenBoxSound(); // Memainkan suara membuka kotak
  }
}

// Untuk melakukan penyebaran kotak secara rekursif dalam permainan
const floodFill = (i, j) => {
  if (stopped || mines[i][j].discovered || mines[i][j].mine) {
    return; // Jika permainan sudah berhenti, kotak telah ditemukan sebelumnya, atau kotak mengandung bom, fungsi akan berhenti
    } else {
      mines[i][j].discovered = true // Menandai kotak sebagai sudah ditemukan
      squares[i * gridWidth + j].style.background = "#ffbf00" // Mengubah warna latar belakang kotak menjadi kuning
      nMinesDiscovered++ // Meningkatkan jumlah kotak yang sudah ditemukan

      // Jika semua kotak yang bukan bom telah ditemukan, maka permainan dihentikan, membunyikan suara kemenangan, dan menampilkan pesan kemenangan
      if (nMinesDiscovered === gridWidth * gridHeight - totalMines) {
        clearInterval(interval);
        playWinSound();
        Swal.fire({
          title: "Good Game",
          text: "You won the game. Try again!",
          iconHtml: '<img src="./src/piala.png" class="custom-icon">',
          confirmButtonText: "Let's Go!",
        }).then(() => {
          clearInterval(interval);
        });
      }

      // Jika kotak pada posisi (i, j) memiliki jumlah bom tetangga yang bukan nol, maka menampilkan jumlah bom tersebut di kotak
      if (mines[i][j].adjacentMines != 0) {
        squares[i * gridWidth + j].innerText = mines[i][j].adjacentMines
        return // Fungsi berhenti setelah menampilkan jumlah bom kotak tetangga
      }
    }

    // Memanggil rekursif floodFill untuk menyebar ke kotak tetangga yang valid
    if ((i - 1 >= 0) && (j - 1 >= 0)) {
      floodFill(i - 1, j - 1)
    }
    if (i - 1 >= 0) {
      floodFill(i - 1, j)
    }
    if ((i - 1 >= 0) && (j + 1 < mines[i].length)) {
      floodFill(i - 1, j + 1)
    }
    if (j - 1 >= 0) {
      floodFill(i, j - 1)
    }
    if (j + 1 < mines[i].length) {
      floodFill(i, j + 1)
    }
    if ((i + 1 < mines.length) && (j - 1 >= 0)) {
      floodFill(i + 1, j - 1)
    }
    if ((i + 1 < mines.length)) {
      floodFill(i + 1, j)
    }
    if ((i + 1 < mines.length) && (j + 1 < mines[i].length)) {
      floodFill(i + 1, j + 1)
    }
    return // Fungsi berhenti setelah melakukan penyebaran rekursif
  }

// untuk menampilkan kotak bom saat pemain mengklik kotak yang berisi bom
const blow = () => {
    for (let i = 0; i < mines.length; i++) {
      for (let j = 0; j < mines[i].length; j++) {
        if (mines[i][j].mine) {
          const bombImg = document.createElement('img');
          bombImg.src = './src/bomb.png'; // Mengatur sumber gambar untuk gambar bom
          squares[i * gridWidth + j].innerHTML = ''; // Menghapus isi kotak saat ini
          squares[i * gridWidth + j].appendChild(bombImg); // Menambahkan gambar bom ke dalam kotak
        }
      }
    }
  
    stopped = true;
    Swal.fire({
        title: 'Game Over',
        text: 'You lost the game. Try again!',
        iconHtml: '<img src="./src/duar.png" class="custom-icon">',  // Mengatur ikon pesan dengan gambar ledakan
        confirmButtonText: 'Retry'
    });
  };
      
// Untuk menandai kotak dengan bendera
const putFlag = (i, j) => {
  if (stopped || mines[i][j].discovered || nMinesDiscovered === gridWidth * gridHeight - totalMines) {
    return;
  }

  if (!mines[i][j].flagType) {
    const flagImg = document.createElement('img');
    flagImg.src = './src/flag_ok.png'; // Mengatur sumber gambar untuk bendera yang ditempatkan dengan benar
    squares[i * gridWidth + j].appendChild(flagImg); // Menambahkan gambar bendera ke dalam kotak
    nMines++;
    minesCountText.innerText = `${nMines}/${totalMines}`; // Memperbarui teks jumlah tambang yang ditandai
    mines[i][j].flagType = FLAG_TYPES.OK; // Menandai jenis bendera sebagai benar.
    playFlagSound(); // Memutar efek suara saat menandai kotak
  } else if (mines[i][j].flagType === FLAG_TYPES.OK) {
    const flagDoubtImg = document.createElement('img');
    flagDoubtImg.src = './src/flag_doubt.png'; // Mengatur sumber gambar untuk bendera yang diragukan
    squares[i * gridWidth + j].innerHTML = '';  // Menghapus isi kotak saat ini
    squares[i * gridWidth + j].appendChild(flagDoubtImg); // Menambahkan gambar bendera yang diragukan ke dalam kotak
    nMines--;
    minesCountText.innerText = `${nMines}/${totalMines}`; // Memperbarui teks jumlah tambang yang ditandai
    mines[i][j].flagType = FLAG_TYPES.DOUBT; // Menandai jenis bendera sebagai diragukan
    playFlagSound(); // Memutar efek suara saat mengubah tanda kotak menjadi ragu-ragu
  } else if (mines[i][j].flagType === FLAG_TYPES.DOUBT) {
    squares[i * gridWidth + j].innerHTML = ''; // Menghapus isi kotak saat ini.
    mines[i][j].flagType = undefined; // Menghapus jenis bendera.
  }
}

// Untuk menghitung waktu dalam permainan dan menampilkan nilainya pada elemen HTML
const stopwatch = () => {
  if (!paused && !stopped) {
    seconds++ // // Meningkatkan nilai 1 detik saat tidak dalam kondisi paused atau stopped
  }

  // Menampilkan nilai detik pada elemen HTML
  if (seconds <= 9) {
    appendSeconds.innerHTML = "0" + seconds 
  }
  if (seconds > 9 && seconds < 60) {
    appendSeconds.innerHTML = seconds  
  }
  if (seconds > 59) {
    seconds = 0
    appendSeconds.innerHTML = seconds 
    minutes++ 
  }

  // Menampilkan nilai menit pada elemen HTML
  if (minutes <= 9) {
    appendMinutes.innerHTML = "0" + minutes
  }
  if (minutes > 9 && minutes < 60) {
    appendMinutes.innerHTML = minutes
  }
  if (minutes > 59) {
    minutes = 0
    appendMinutes.innerHTML = minutes 
    minutes++
  }

  // Menampilkan nilai jam pada elemen HTML
  if (hours <= 9) {
    appendHours.innerHTML = "0" + hours
  }
  if (hours > 9 && hours < 60) {
    appendHours.innerHTML = hours
  }
  if (hours > 59) {
    hours = 0
    appendHours.innerHTML = hours  
    hours++ 
  }
}

// Untuk mengatur ulang tampilan stopwatch ke nilai awal
const clearStopwatch = () => {
  appendSeconds.innerHTML = "00"
  appendMinutes.innerHTML = "00"
  appendHours.innerHTML = "00"
}
// Untuk memulai penghitungan waktu dengan interval 1 detik
const startTimer = () => {
  clearInterval(interval) // Menghapus interval yang sudah ada sebelumnya
  interval = setInterval(stopwatch, 1000) // Mengatur interval dengan memanggil fungsi stopwatch setiap 1 detik
}

// Untuk menghentikan atau melanjutkan permainan
const pause = () => {
  paused = !paused
  if (paused) {
    pauseBtn.innerHTML = 'Continue'  // Mengubah teks tombol menjadi "Continue" saat permainan dijeda
    grid.style.visibility = 'hidden'
  } else {
    pauseBtn.innerHTML = 'Pause'  // Mengubah teks tombol menjadi "Pause" saat permainan dilanjutkan
    grid.style.visibility = 'visible'
  }
  playPauseSound(); // Memutar efek suara saat tombol pause ditekan
}

// Untuk memulai permainan baru berdasarkan pilihan ukuran grid dan tingkatan level
const newGame = () => {
  const size = document.getElementById('sizeGrid')
  switch (size.value) {
    case 'Beginner':
      gridWidth = 12
      gridHeight = 12
      break;
    case 'Intermediate':
      gridWidth = 16
      gridHeight = 16
      break;
    case 'Expert':
      gridWidth = 20
      gridHeight = 20
      break;

    default:
      break;
  }
  startGame() // Memanggil fungsi startGame untuk memulai permainan baru
  playNewGameSound(); // Memutar efek suara saat memulai permainan baru
}

// Untuk mengatur langkah-langkah awal saat memulai permainan.
const startGame = () => {
  setInitialVariables() // Mengatur variabel awal permainan
  clearInterval(interval) // Menghapus interval yang ada sebelumnya
  clearStopwatch() // Mengatur ulang tampilan stopwatch
  populateGrid() // Mengisi grid dengan kotak-kotak.
  setMines() // Menentukan posisi bom-bom di grid
  setAdjancentMines() // Menghitung jumlah bom terdekat di setiap kotak
}

// Mengambil audio dari HTML yang berfungsi sebagai sound effect
const playNewGameSound = () => {
  const newGameSound = document.getElementById('newGameSound');
  newGameSound.play();
}
const playPauseSound = () => {
  const pauseSound = document.getElementById('pauseSound');
  pauseSound.play();
}
const playOpenBoxSound = () => {
  const openBoxSound = document.getElementById('openBoxSound');
  openBoxSound.play();
}
const playBlowSound = () => {
  const blowSound = document.getElementById('blowSound');
  blowSound.play();
}
const playWinSound = () => {
  const winSound = document.getElementById('winSound');
  winSound.play();
}
const playFlagSound = () => {
  const flagSound = document.getElementById('flagSound');
  flagSound.play();
}
const playGuideSound = () => {
  const guideSound = document.getElementById('guideSound');
  guideSound.play();
}

// Untuk mengatur volume dari sound effect
const newGameSound = document.getElementById('newGameSound');
newGameSound.volume = 1; 
const openBoxSound = document.getElementById('openBoxSound');
openBoxSound.volume = 1; 
const blowSound = document.getElementById('blowSound');
blowSound.volume = 1; 
const winSound = document.getElementById('winSound');
winSound.volume = 1; 
const flagSound = document.getElementById('flagSound');
flagSound.volume = 0.5;
const pauseSound = document.getElementById('pauseSound');
pauseSound.volume = 0.2; 
const guideSound = document.getElementById('guideSound');
guideSound.volume = 0.4; 

// Untuk menyimpan ukuran grid
let gridWidth = 12
let gridHeight = 12

// Untuk menyimpan jumlah bom
let nMines
let totalMines
let nMinesDiscovered

// Untuk menunjukkan status permainan
let stopped
let paused
let firstClick

// Untuk menyimpan informasi tentang kotak dan bom
let squares
let mines

// Untuk menyimpan informasi waktu dalam permainan
let seconds
let minutes
let hours

// Untuk menyimpan ID interval untuk mengupdate waktu
let interval

// Fungsi untuk menampilkan panduan cara bermain
function showGuide() {
  Swal.fire({
    title: 'Guide',
    html: `
      <ul style="list-style: none; padding: 0; margin: 0;">
        <li> ○ Use the left button to open a box</li>
        <li><img src="./src/guide1.png" style="width: 125px; height: auto; display: block; margin: 0 auto;"></li>
        <li> ○ Each number indicates the number of bombs around it</li>
        <li><img src="./src/guide3.png" style="width: 125px; height: auto; display: block; margin: 0 auto;"></li>
        <li> ○ Use the right button to mark a box</li>
        <li><img src="./src/guide2.png" style="width: 240px; height: auto; display: block; margin: 0 auto;"></li>
      </ul>
    `,
    showCloseButton: true,
    confirmButtonText: 'Close',
    showClass: { backdrop: 'swal2-noanimation' },
    hideClass: { backdrop: 'swal2-noanimation' }
  });
  playGuideSound();
}

// Untuk memanggil fungsi showGuide() saat halaman dimuat
document.addEventListener("DOMContentLoaded", showGuide);

// Untuk mencegah munculnya menu konteks saat mengklik kanan
document.addEventListener('contextmenu', event => event.preventDefault())

startGame() // Memanggil fungsi startGame untuk memulai permainan saat halaman dimuat