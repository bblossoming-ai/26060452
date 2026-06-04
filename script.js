const commentInput = document.getElementById("commentInput");
const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");
const notice = document.getElementById("notice");
const stage = document.querySelector(".stage");
const badWordBubble = document.getElementById("badWordBubble");
const commentList = document.getElementById("commentList");
const commentCount = document.getElementById("commentCount");

let comments = [];

// 수업용 예시 필터입니다.
// 실제 서비스에서는 더 정교한 신고, 문맥 판단, 교사 검토 기능이 필요합니다.
const badWords = [
  "시발", "씨발", "ㅅㅂ", "ㅆㅂ",
  "개새끼", "개색기", "개쉐끼",
  "존나", "ㅈㄴ",
  "병신", "ㅂㅅ",
  "꺼져", "죽어", "미친", "바보", "멍청이",
  "못생김", "극혐", "노답", "쓰레기"
];

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findBadWords(text) {
  return badWords.filter(word => {
    const pattern = new RegExp(escapeRegExp(word), "gi");
    return pattern.test(text);
  });
}

function cleanComment(text) {
  let cleaned = text;

  badWords.forEach(word => {
    const pattern = new RegExp(escapeRegExp(word), "gi");
    cleaned = cleaned.replace(pattern, "");
  });

  // 나쁜 단어가 사라진 뒤 남는 공백과 문장부호를 정리합니다.
  cleaned = cleaned
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.!?])/g, "$1")
    .replace(/([,.!?]){2,}/g, "$1")
    .trim();

  return cleaned;
}

function showDogAnimation(words, callback) {
  badWordBubble.textContent = `나쁜 말 발견: ${words.slice(0, 3).join(", ")}`;
  stage.classList.remove("active");
  void stage.offsetWidth; // 애니메이션 재시작용
  stage.classList.add("active");

  setTimeout(() => {
    stage.classList.remove("active");
    callback();
  }, 1500);
}

function addComment(text, wasCleaned) {
  const li = document.createElement("li");
  const safeText = text || "강아지가 나쁜 말을 모두 물고 갔어요. 다음에는 더 따뜻한 말을 남겨 봐요.";

  li.innerHTML = `
    <div class="avatar">🐾</div>
    <div class="comment-content">
      <div>${safeText}</div>
      <div class="comment-meta">${wasCleaned ? "나쁜 말이 지워진 뒤 등록됨" : "따뜻한 댓글로 등록됨"}</div>
    </div>
  `;

  commentList.prepend(li);
  comments.push(safeText);
  commentCount.textContent = `댓글 수 ${comments.length}개`;
}

function submitComment() {
  const original = commentInput.value.trim();

  if (!original) {
    notice.textContent = "댓글을 먼저 입력해 주세요.";
    notice.className = "notice warning";
    return;
  }

  const detected = findBadWords(original);

  if (detected.length > 0) {
    const cleaned = cleanComment(original);
    notice.textContent = "강아지가 상처 주는 말을 물고 갔어요. 남은 댓글이 등록됩니다.";
    notice.className = "notice warning";

    showDogAnimation(detected, () => {
      addComment(cleaned, true);
      commentInput.value = "";
      notice.textContent = "좋은 디지털 공간은 우리가 함께 만들어 가요.";
      notice.className = "notice success";
    });
  } else {
    addComment(original, false);
    commentInput.value = "";
    notice.textContent = "따뜻한 댓글이 등록되었어요.";
    notice.className = "notice success";
  }
}

submitBtn.addEventListener("click", submitComment);

commentInput.addEventListener("keydown", event => {
  if (event.ctrlKey && event.key === "Enter") {
    submitComment();
  }
});

resetBtn.addEventListener("click", () => {
  commentInput.value = "";
  notice.textContent = "상대방이 듣고 상처받지 않을 말인지 한 번 더 생각해 봐요.";
  notice.className = "notice";
});
