// 진출로그 지도 컨테이너선 애니메이션 - 지도가 화면에 보일 때 출발
// 남아프리카공화국 아래 지점에서 처음 출발한 뒤, 오른쪽 화면 밖으로 사라지자마자
// 왼쪽 화면 밖에서 바로 다시 나타나는 순환으로 전환 (배는 한 번에 한 대만 보임)
document.addEventListener("DOMContentLoaded", () => {
  const shipA = document.querySelector(".log-map-ship-a");
  const map = document.querySelector(".log-map");

  if (shipA && map) {
    const startSailing = () => {
      shipA.classList.add("is-sailing");
      shipA.addEventListener(
        "animationend",
        () => {
          shipA.classList.remove("is-sailing");
          shipA.classList.add("is-looping");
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

  // 진출 로그 필터는 assets/js/log-dynamic.js에서 게시글 로딩 후 연결합니다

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
