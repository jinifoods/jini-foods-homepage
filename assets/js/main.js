// 인트로 영상
document.addEventListener("DOMContentLoaded", () => {
  const introOverlay = document.querySelector("#intro-overlay");

  if (introOverlay) {
    const introVideo = document.querySelector("#intro-video");
    const introSkip = document.querySelector("#intro-skip");
    const introSound = document.querySelector("#intro-sound");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const params = new URLSearchParams(window.location.search);
    const skipIntro = params.get("nointro") === "1";

    if (skipIntro) {
      params.delete("nointro");
      const cleanUrl = window.location.pathname + (params.toString() ? "?" + params.toString() : "") + window.location.hash;
      window.history.replaceState({}, "", cleanUrl);
    }

    let safetyTimer = null;
    let endHoldTimer = null;

    const hideIntro = () => {
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      if (endHoldTimer) {
        clearTimeout(endHoldTimer);
        endHoldTimer = null;
      }
      introOverlay.classList.add("is-hidden");
      document.body.classList.remove("intro-active");
      introVideo.pause();
      setTimeout(() => introOverlay.remove(), 1400);
    };

    // 영상이 끝나면 바로 넘기지 않고, 마지막 장면을 잠시 정지화면으로 보여준 뒤 전환
    const holdOnLastFrame = () => {
      endHoldTimer = setTimeout(hideIntro, 1500);
    };

    if (prefersReducedMotion || skipIntro) {
      introOverlay.remove();
    } else {
      document.body.classList.add("intro-active");
      introVideo.addEventListener("ended", holdOnLastFrame);
      introVideo.addEventListener("error", hideIntro);
      introSkip.addEventListener("click", hideIntro);

      const updateSoundButton = () => {
        if (!introSound) return;
        introSound.setAttribute("aria-pressed", String(!introVideo.muted));
        introSound.textContent = introVideo.muted ? "🔇 소리 켜기" : "🔊 소리 끄기";
      };

      // 실제로 재생이 시작될 때마다 버튼 상태를 동기화 (음소거 전환 타이밍에 상관없이 항상 정확하게)
      introVideo.addEventListener("play", updateSoundButton);
      introVideo.addEventListener("volumechange", updateSoundButton);

      // 소리와 함께 자동재생을 먼저 시도하고, 브라우저 정책으로 막히면 음소거로 재시도
      let unmutedAttemptSettled = false;

      const fallbackToMuted = () => {
        if (unmutedAttemptSettled) return;
        unmutedAttemptSettled = true;
        introVideo.muted = true;
        introVideo.play().catch(hideIntro);
      };

      introVideo.muted = false;
      const unmutedPlay = introVideo.play();

      if (unmutedPlay && typeof unmutedPlay.then === "function") {
        unmutedPlay
          .then(() => {
            unmutedAttemptSettled = true;
          })
          .catch(fallbackToMuted);
      } else {
        unmutedAttemptSettled = true;
      }

      // 일부 모바일 브라우저는 play() 프로미스가 응답(성공/실패)하지 않고 멈춰있는 경우가 있어,
      // 짧은 시간 안에 응답이 없으면 기다리지 않고 바로 음소거 재생으로 전환
      setTimeout(fallbackToMuted, 700);

      if (introSound) {
        introSound.addEventListener("click", () => {
          introVideo.muted = !introVideo.muted;
          updateSoundButton();
        });
      }

      // 영상이 아예 재생되지 않고 멈추는 경우를 대비한 최후의 안전장치 (정상적으로 로딩되면 절대 발동 안 함)
      safetyTimer = setTimeout(hideIntro, 20000);
    }
  }
});

// 진출로그 지도 컨테이너선 애니메이션 - 지도가 화면에 보일 때 출발
// 배 A: 남아프리카공화국 아래 지점에서 처음 출발한 뒤, 화면 밖(왼쪽)에서 나타나는 순환으로 전환
// 배 B: 배 A가 오른쪽으로 절반쯤 사라졌을 때 왼쪽 화면 밖에서 나타나 순환 (지구가 둥그니 계속 도는 느낌)
document.addEventListener("DOMContentLoaded", () => {
  const shipA = document.querySelector(".log-map-ship-a");
  const shipB = document.querySelector(".log-map-ship-b");
  const map = document.querySelector(".log-map");

  if (shipA && shipB && map) {
    const startSailing = () => {
      shipA.classList.add("is-sailing");
      shipA.addEventListener(
        "animationend",
        () => {
          shipA.classList.remove("is-sailing");
          shipA.classList.add("is-looping");
          // 순환 구간(100s)의 79.2%만큼 지난 시점 = 배 A가 아직 오른쪽에 온전히 남아있는 상태에서
          // 막 화면 밖으로 빠져나가기 시작하는 순간. 그때 배 B가 왼쪽 화면 밖에서 나타나도록 해서
          // 두 배가 겹쳐 보이는 구간을 넉넉히 확보한다. 이후로는 계속 같은 간격으로 반복된다.
          setTimeout(() => shipB.classList.add("is-sailing"), 79200);
        },
        { once: true }
      );
    };

    if (!("IntersectionObserver" in window)) {
      startSailing();
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              startSailing();
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      observer.observe(map);
    }
  }
});

// 대표 소개 사진 - 1초 간격으로 표정이 바뀌는 애니메이션
document.addEventListener("DOMContentLoaded", () => {
  const founderPhoto = document.querySelector("#founder-photo");

  if (founderPhoto) {
    const frames = Array.from(founderPhoto.querySelectorAll(".founder-frame"));
    let intervalId = null;
    let frameIndex = 0;

    const showFrame = (index) => {
      frames.forEach((frame, i) => frame.classList.toggle("is-active", i === index));
    };

    const playSequence = () => {
      if (intervalId) clearInterval(intervalId);
      frameIndex = 0;
      showFrame(frameIndex);
      intervalId = setInterval(() => {
        frameIndex = (frameIndex + 1) % frames.length;
        showFrame(frameIndex);
      }, 1000);
    };

    playSequence();

    founderPhoto.addEventListener("click", playSequence);
    founderPhoto.addEventListener("mouseenter", playSequence);
  }
});

// 모바일 내비게이션 토글
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      toggle.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 진출 로그 필터
  const filterButtons = document.querySelectorAll(".filter-btn");
  const entries = document.querySelectorAll(".log-entry");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      const stage = btn.dataset.stage;
      entries.forEach((entry) => {
        const match = stage === "all" || entry.dataset.stage === stage;
        entry.hidden = !match;
      });
    });
  });

  // 문의폼 (Web3Forms) 제출
  const contactForm = document.querySelector("#contact-form");

  if (contactForm) {
    const submitBtn = contactForm.querySelector("#submit-btn");
    const statusEl = contactForm.querySelector("#form-status");

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const accessKey = contactForm.querySelector('[name="access_key"]').value;
      if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
        statusEl.textContent = "문의 접수 기능이 아직 연결되지 않았습니다. 잠시 후 다시 시도해주세요. / This feature isn't connected yet. Please try again later.";
        statusEl.className = "form-status error";
        return;
      }

      submitBtn.disabled = true;
      statusEl.textContent = "전송 중... / Sending...";
      statusEl.className = "form-status";

      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(contactForm),
        });
        const result = await response.json();

        if (result.success) {
          statusEl.textContent = "문의가 정상적으로 접수되었습니다. 빠르게 답변드리겠습니다. / Your message has been sent. We'll get back to you soon.";
          statusEl.className = "form-status success";
          contactForm.reset();
        } else {
          statusEl.textContent = "전송에 실패했습니다. 잠시 후 다시 시도해주세요. / Something went wrong. Please try again later.";
          statusEl.className = "form-status error";
        }
      } catch (err) {
        statusEl.textContent = "네트워크 오류로 전송하지 못했습니다. 잠시 후 다시 시도해주세요. / A network error occurred. Please try again later.";
        statusEl.className = "form-status error";
      } finally {
        submitBtn.disabled = false;
      }
    });
  }
});
