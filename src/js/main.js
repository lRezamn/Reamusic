import Swiper from 'swiper';
import 'swiper/css';

let musics = [];
let currentMusicId;
let genres = [];
let currentGenre = "";
const swiperInstances = {};

document.addEventListener("error", (event) => {
    if (!(event.target instanceof HTMLImageElement)) return;

    const image = event.target;
    const fallback = image.nextElementSibling;
    const imageFilter = fallback?.nextElementSibling;

    if (!fallback?.classList.contains("music-cover-fallback")) return;

    image.classList.add("hidden");
    fallback?.classList.remove("hidden");
    imageFilter?.classList.remove("bg-black/25");

}, true);

const showToast = (message) => {
    const toastContainer = document.querySelector(".toast-container");
    let isMouseOver = false;

    toastContainer.insertAdjacentHTML("beforeend", `
        <div class="toast bg-slate-900 border border-slate-300 rounded-xl shadow-lg text-sm overflow-x-hidden z-80" role="status">
            <div class="p-4 flex items-center gap-2">
                <div class="toast-message w-88 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7f22fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-exclamation-point preview-icon toast-icon shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                    <p class="toast-text">${message}</p>
                </div>
                <button type="button" class="toast-close cursor-pointer" aria-label="Close notification">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#99a1af" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x preview-icon"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
            </div>
            <div class="toast-progress h-1 rounded-xl bg-violet-600"></div>
        </div>
    `)
    const toast = toastContainer.lastElementChild;
    const toastProgress = toast.lastElementChild;
    let toastProgressNum = 100;
    const toastClose = toast.firstElementChild.lastElementChild;

    toast.addEventListener("mouseenter", () => {isMouseOver = true})
    toast.addEventListener("mouseleave", () => {isMouseOver = false});

    const toastProgressInterval = setInterval(() => {
        if (!isMouseOver) {
            toastProgress.style.width = `${--toastProgressNum}%`;
            if (!toastProgressNum) {
                clearInterval(toastProgressInterval)
                toast.remove();
            }
        }
    }, 50)

    toastClose.addEventListener("click", () => {
        clearInterval(toastProgressInterval)
        toast.remove();
    })
};

const getData = async () => {
    try {
        const response = await fetch("/data/musics.json");

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        musics = await response.json();

        if (musics.length === 0) {
            console.warn("No music data found");
            showToast("Currently, there is no musics to show");
            return false;
        }

        genres = [...new Set(musics.map(music => music.genre))].sort();
        currentGenre = genres[0];

        return true;
    } catch (error) {
        console.error("Failed to load musics data:", error);
        showToast("Failed to load musics data");
        return false;
    }
};

const resetCover = (image) => {
    const fallback = image.nextElementSibling;
    const imageFilter = fallback?.nextElementSibling;

    image.classList.remove("hidden");
    fallback?.classList.add("hidden");
    imageFilter?.classList.add("bg-black/25");
};

const playMusic = (id) => {
    const audioTag = document.querySelector("#music-player")
    const musicPlayer = document.querySelector(".music-player")
    const musicId = document.querySelector(".music-player .music-id")
    const musicCardMobileCover = document.querySelector(".music-player .music-card-mobile .music-cover img")
    const musicCardMobileName = document.querySelector(".music-player .music-card-mobile .music-name")
    const musicCardDesktopCover = document.querySelector(".music-player .music-card-desktop .music-cover img")
    const musicCardDesktopName = document.querySelector(".music-player .music-card-desktop .music-name")
    const footer = document.querySelector("footer")

    const music = musics.find(music => music.id === id );

    currentMusicId = id;

    resetCover(musicCardMobileCover);
    resetCover(musicCardDesktopCover);

    audioTag.src = music.audio;
    musicId.value = music.id;
    musicCardMobileCover.src = music.cover;
    musicCardMobileName.firstElementChild.textContent = music.title;
    musicCardMobileName.lastElementChild.textContent = music.genre;
    musicCardDesktopCover.src = music.cover;
    musicCardDesktopName.firstElementChild.textContent = music.title;
    musicCardDesktopName.lastElementChild.textContent = music.genre;
    musicPlayer.classList.remove("hidden");
    footer.classList.add("mb-40");
    footer.classList.add("lg:mb-24");

};

const musicPlayer = () => {
    const audioTag = document.querySelector("#music-player");
    const musicProgress = document.querySelector(".music-player .music-progress input");
    const musicControlsPrevious = document.querySelector(".music-player .music-controls .previous");
    const musicControlsPlay = document.querySelector(".music-player .music-controls .play");
    const musicControlsPause = document.querySelector(".music-player .music-controls .pause");
    const musicControlsNext = document.querySelector(".music-player .music-controls .next");
    const musicVolumeUnmute = document.querySelector(".music-player .volume .unmute");
    const musicVolumeMute = document.querySelector(".music-player .volume .mute");
    const musicVolumeProgress = document.querySelector(".music-player .volume .volume-progress");
    const musicCurrentTimeMobile = document.querySelector(".music-player .time-mobile .current");
    const musicDurationMobile = document.querySelector(".music-player .time-mobile .duration");
    const musicCurrentTimeDesktop = document.querySelector(".music-player .time-desktop .current");
    const musicDurationDesktop = document.querySelector(".music-player .time-desktop .duration");

    const startPlayback = async () => {
        try {
            await audioTag.play();
        } catch (error) {
            if (error.name === "AbortError") return;
            console.error("Failed to play the audio:", error);
            if (error.name === "NotAllowedError") {
                showToast("Failed to play the audio");
            }
            updatePlaybackUI(false);
        }
    };

    const changeTrack = (direction) => {
        const currentIndex = musics.findIndex(
            music => music.id === currentMusicId
        );

        if (currentIndex === -1) return;

        const nextIndex = (currentIndex + direction + musics.length) % musics.length;

        playMusic(musics[nextIndex].id);
    };

    const updatePlaybackUI = (isPlaying) => {
        musicControlsPlay.classList.toggle("hidden", isPlaying);
        musicControlsPause.classList.toggle("hidden", !isPlaying);
    };

    musicProgress.addEventListener("change", () => {audioTag.currentTime = (musicProgress.value/100)*audioTag.duration})

    musicControlsPrevious.addEventListener("click", () => {changeTrack(-1)})

    musicControlsNext.addEventListener("click", () => {changeTrack(1)})

    musicControlsPlay.addEventListener("click", startPlayback)

    musicControlsPause.addEventListener("click", () => {audioTag.pause()})

    musicVolumeUnmute.addEventListener("click", () => {
        musicVolumeUnmute.classList.toggle("hidden")
        musicVolumeMute.classList.toggle("hidden")
        audioTag.muted = true
    })

    musicVolumeMute.addEventListener("click", () => {
        musicVolumeUnmute.classList.toggle("hidden")
        musicVolumeMute.classList.toggle("hidden")
        audioTag.muted = false
    })

    musicVolumeProgress.addEventListener("input", () => {audioTag.volume = musicVolumeProgress.value/10})

    audioTag.addEventListener("loadedmetadata", () => {
        const currentTime = timeFormat(audioTag.currentTime);
        const duration = timeFormat(audioTag.duration);
        musicCurrentTimeMobile.textContent = currentTime;
        musicDurationMobile.textContent = duration;
        musicCurrentTimeDesktop.textContent = currentTime;
        musicDurationDesktop.textContent = duration;
        musicProgress.value = (audioTag.currentTime/audioTag.duration)*100;
        startPlayback();
    });

    audioTag.addEventListener("timeupdate", () => {
        const currentTime = timeFormat(audioTag.currentTime);
        musicCurrentTimeMobile.textContent = currentTime;
        musicCurrentTimeDesktop.textContent = currentTime;
        musicProgress.value = (audioTag.currentTime/audioTag.duration)*100;
    });

    audioTag.addEventListener("play", () => {updatePlaybackUI(true)})

    audioTag.addEventListener("pause", () => {updatePlaybackUI(false)})

    audioTag.addEventListener("error", () => {
        console.error("Failed to load audio:", audioTag.error);
        showToast("Failed to load the audio");
        updatePlaybackUI(false);
    });

    audioTag.addEventListener("ended", () => {changeTrack(1)});

};

const search = () => {
    const searchIcon = document.querySelector(".search-icon");
    const searchSection = document.querySelector("#search");
    const searchInput = document.querySelector("#search-input");
    const searchResultContainer = document.querySelector(".search-result");
    const searchResultTitle = document.querySelector(".search-result-title");
    const searchResultWrapper = document.querySelector(".search-result-wrapper");
    const searchResultCloseIcon = document.querySelector(".search-result-close-icon");
    let searchResult = [];
    searchIcon.addEventListener("click", () => {
        searchSection.scrollIntoView();
        searchInput.focus();
        searchResultContainer.classList.remove("hidden");
    });
    searchInput.addEventListener("click", () => {searchResultContainer.classList.remove("hidden")});
    searchResultCloseIcon.addEventListener("click", () => {
        searchResultContainer.classList.add("hidden")
        searchResultWrapper.innerHTML = "";
        searchResultTitle.classList.remove("hidden");
        searchResultTitle.textContent = "search for musics, genres, ...";
        searchInput.value = "";
    });
    searchInput.addEventListener("input", () => {
        const searchTerm = searchInput.value.trim().toLowerCase();
        if (searchTerm.length >= 3) {
            searchResult = musics.filter((music) => {
                return music.title.toLowerCase().indexOf(searchTerm) !== -1 || music.genre.toLowerCase().indexOf(searchTerm) !== -1
            })
            if (searchResult.length) {
                searchResultWrapper.innerHTML = "";
                searchResultTitle.classList.add("hidden")
                searchResult.forEach((music) => {
                    searchResultWrapper.insertAdjacentHTML("beforeend", `
                        <div class="music-result h-25 flex justify-between items-center">
                            <div class="music-card h-full flex items-center">
                                <div class="music-cover h-full relative py-3">
                                    <img class="h-full rounded-xl border border-slate-300" src="${music.cover}" alt="" decoding="async">
                                    <div class="music-cover-fallback w-full h-full aspect-square flex justify-center items-center rounded-xl border border-slate-300 bg-slate-900 group transition duration-400 hidden">  
                                        <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#7f22fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eighth-notes preview-icon"><path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/><circle cx="18" cy="16" r="3"/><circle cx="6" cy="19" r="3"/></svg>
                                    </div>
                                    <div class="music-cover-filter w-full aspect-square rounded-xl border border-slate-300 bg-black/25 absolute top-3"></div>
                                </div>
                                <div class="music-name ml-5">
                                    <span>${music.title}</span>
                                    <br>
                                    <span class="text-gray-400">${music.genre}</span>
                                </div>
                            </div>
                            <div class="play-btn">
                                <button type="button" aria-label="Play ${music.title}" class="rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-900 transition duration-400 cursor-pointer">Play</button>
                            </div>
                        </div>
                        <hr>
                    `)
                    searchResultWrapper.lastElementChild.previousElementSibling.lastElementChild.lastElementChild.addEventListener("click", () => {playMusic(music.id)})
                })
            } else {
                searchResultWrapper.innerHTML = "";
                searchResultTitle.classList.remove("hidden");
                searchResultTitle.textContent = "No music matches your search";
            }
        } else {
            searchResultWrapper.innerHTML = "";
            searchResultTitle.classList.remove("hidden");
            searchResultTitle.textContent = "search for musics, genres, ...";
        }
    })
};

const musicSlider = (musics, className) => {
    const sliderContainer = document.querySelector(`${className} .swiper-wrapper`);
    if (swiperInstances[className]) {
        swiperInstances[className].destroy(true, true);
    }
    sliderContainer.innerHTML = "";
    musics.forEach((music) => {
        sliderContainer.insertAdjacentHTML("beforeend", `
            <div class="swiper-slide music-card w-60">
                <div class="music-cover relative w-full mb-2.5 aspect-square">
                    <img class="music-cover-img w-full rounded-xl border border-slate-300 contrast-125" src="${music.cover}" alt="" decoding="async">
                    <div class="music-cover-fallback w-full h-full flex justify-center items-center rounded-xl border border-slate-300 bg-slate-900 hidden">
                        <svg xmlns="http://www.w3.org/2000/svg" width="75" height="75" viewBox="0 0 24 24" fill="none" stroke="#7f22fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eighth-notes preview-icon"><path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/><circle cx="18" cy="16" r="3"/><circle cx="6" cy="19" r="3"/></svg>
                    </div>
                    <div class="music-cover-filter w-full h-full flex justify-end md:justify-center items-end md:items-center rounded-xl border border-slate-300 bg-black/25 md:hover:bg-black/80 group absolute top-0 transition duration-400">
                        <button type="button" aria-label="Play ${music.title}" class="m-1 md:m-0 md:w-13 md:h-13 flex justify-center items-center md:rounded-full md:bg-violet-600 md:hover:bg-violet-900 cursor-pointer md:border md:border-white transition duration-400 md:opacity-0 md:group-hover:opacity-100" title="play">
                            <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 24 24" fill="#7f22fe" stroke="#cad5e2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play preview-icon"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>
                        </button>
                    </div>
                </div>
                <div class="music-name">${music.title}</div>
                <div class="music-name text-sm text-gray-400">${music.genre.toLowerCase()}</div>
            </div>
        `)
        sliderContainer.lastElementChild.firstElementChild.lastElementChild.lastElementChild.addEventListener("click", () => {playMusic(music.id)})
    })
    swiperInstances[className] = new Swiper(className, {
        autoplay: false,
        slidesPerView: "auto",
        spaceBetween: 30,
        breakpoints: {
            320: {slidesPerView: 1.2},
            370: {slidesPerView: 1.3},
            420: {slidesPerView: 1.4},
            470: {slidesPerView: 1.6},
            520: {slidesPerView: 1.9},
            580: {slidesPerView: 2.2},
            640: {slidesPerView: 2.4},
            768: {slidesPerView: 2.9},
            1024: {slidesPerView: 3.9},
            1280: {slidesPerView: 4.8},
            1536: {slidesPerView: 5.4},
        }
    });
};

const genresSlider = () => {
    const genresContainer = document.querySelector(".genres .genres-text .genres-container")
    genresContainer.innerHTML = "";
    genres.forEach((genre) => {
        if (genre === currentGenre) {
            genresContainer.insertAdjacentHTML("beforeend", `
                  <button type="button" aria-pressed="true" class="text-xs md:text-sm font-bold my-1 py-1 px-2 mx-2 border rounded-xl text-violet-600 border-violet-600 bg-violet-200 transition duration-300">${genre}</button>
        `)
        }
        else {
            genresContainer.insertAdjacentHTML("beforeend", `
                  <button type="button" aria-pressed="false" class="text-xs md:text-sm font-bold my-1 py-1 px-2 mx-2 bg-white/20 border rounded-xl cursor-pointer hover:text-violet-600 hover:hover:border-violet-600 hover:bg-violet-200 transition duration-300">${genre}</button>
        `)
            genresContainer.lastElementChild.addEventListener("click",() => {
                currentGenre = genre
                genresSlider()
            })
        }
    })
    const genresSliderMusics = musics.filter((music) => {
        return music.genre === currentGenre
    })
    musicSlider(genresSliderMusics, ".genres-slider")

};

const recentlyAddedSlider = () => {
    const recentlyAddedSliderMusics = musics.toReversed().slice(0,9)
    musicSlider(recentlyAddedSliderMusics, ".recently-added-slider")
};

const trendingSlider = () => {
    const trendingSliderMusics = musics.toSorted((music1,music2) => {
        return music2.plays-music1.plays
    }).slice(0,9)
    musicSlider(trendingSliderMusics, ".trending-slider")
};

const timeFormat = (number) => {
    let minute = Math.floor(number/60);
    let seconds = Math.floor(number%60);
    if (seconds < 10) seconds = "0" + seconds
    return `${minute}:${seconds}`
};

const waitForImages = async () => {
    const images = [...document.images];

    await Promise.all(
        images.map((image) => {
            if (image.complete) return Promise.resolve();

            return new Promise((resolve) => {
                image.addEventListener("load", resolve, { once: true });
                image.addEventListener("error", resolve, { once: true });
            });
        })
    );
};

const loadPage = async () => {
    try {
        const isDataLoaded = await getData();
        if (!isDataLoaded) return;
        musicPlayer()
        search()
        genresSlider()
        recentlyAddedSlider()
        trendingSlider()
        await waitForImages();
    } finally {
        document.querySelector(".loading").classList.add("hidden");
        document.body.classList.remove("overflow-hidden");
    }
};

await loadPage();