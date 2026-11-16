(function () {
  var article = document.querySelector("[data-article-slug]");
  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-stat-slug]"));

  function count(value) {
    if (typeof value !== "number" || !isFinite(value)) return null;
    return Math.max(0, Math.floor(value));
  }

  var english = document.documentElement.lang === "en";
  var shareCopy = english
    ? {
        like: "Like",
        unlike: "Unlike",
        copied: "Link copied.",
        copyFail: "Couldn't copy. Copy the address from the bar.",
        kakaoOk: "Link copied. Paste it into a KakaoTalk chat to share.",
        kakaoFail: "Couldn't copy. Paste the address into KakaoTalk.",
      }
    : {
        like: "좋아요",
        unlike: "좋아요 취소",
        copied: "링크를 복사했어요.",
        copyFail: "복사하지 못했어요. 주소창의 링크를 직접 복사해 주세요.",
        kakaoOk: "링크를 복사했어요. 카카오톡 대화창에 붙여 넣으면 공유돼요.",
        kakaoFail: "복사하지 못했어요. 주소창의 링크를 카카오톡에 붙여 주세요.",
      };

  function format(value) {
    return new Intl.NumberFormat(english ? "en-US" : "ko-KR").format(value);
  }

  function paintCounts(root, views, likes) {
    if (!root) return;
    var viewCount = count(views);
    var likeCount = count(likes);
    if (viewCount === null || likeCount === null) return;
    var viewNode = root.querySelector("[data-view-count]");
    var likeNode = root.querySelector("[data-like-count]");
    if (viewNode) viewNode.textContent = format(viewCount);
    if (likeNode) likeNode.textContent = format(likeCount);
    root.hidden = false;
  }

  function paintLike(liked, likes) {
    var likeCount = count(likes);
    if (likeCount === null) return;
    var buttons = document.querySelectorAll("[data-like]");
    Array.prototype.forEach.call(buttons, function (button) {
      button.hidden = false;
      button.setAttribute("aria-pressed", liked ? "true" : "false");
      var label = button.querySelector("[data-like-label]");
      var heart = button.querySelector("[data-heart]");
      var node = button.querySelector("[data-like-count]");
      if (label) label.textContent = liked ? shareCopy.unlike : shareCopy.like;
      if (heart) heart.textContent = liked ? "♥" : "♡";
      if (node) node.textContent = format(likeCount);
    });
  }

  function announce(message) {
    var status = document.querySelector("[data-share-status]");
    if (status) status.textContent = message;
  }

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(value).then(function () {
        return true;
      }).catch(function () {
        return false;
      });
    }
    return Promise.resolve(false);
  }

  function setupShare() {
    var pageUrl = location.href;
    var heading = document.querySelector("h1");
    var title = heading && heading.textContent ? heading.textContent.trim() : document.title;
    Array.prototype.forEach.call(document.querySelectorAll("[data-share-x]"), function (link) {
      link.href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(title) + "&url=" + encodeURIComponent(pageUrl);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-share-in]"), function (link) {
      link.href = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(pageUrl);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (button) {
      button.addEventListener("click", function () {
        copyText(pageUrl).then(function (ok) {
          announce(ok ? shareCopy.copied : shareCopy.copyFail);
        });
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-kakao]"), function (button) {
      button.addEventListener("click", function () {
        copyText(pageUrl).then(function (ok) {
          announce(ok ? shareCopy.kakaoOk : shareCopy.kakaoFail);
        });
      });
    });
    var nativeButtons = document.querySelectorAll("[data-native-share]");
    if (navigator.share) {
      Array.prototype.forEach.call(nativeButtons, function (button) {
        button.hidden = false;
        button.addEventListener("click", function () {
          navigator.share({ title: title, url: pageUrl }).catch(function () {});
        });
      });
    }
  }

  function bindLike(slug) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-like]"), function (button) {
      button.addEventListener("click", function () {
        button.disabled = true;
        fetch("/api/articles/" + encodeURIComponent(slug), {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({ action: "like" }),
        })
          .then(function (response) {
            if (!response.ok) throw new Error("status");
            return response.json();
          })
          .then(function (data) {
            if (!data || data.available !== true) return;
            paintLike(Boolean(data.liked), data.likes);
            Array.prototype.forEach.call(document.querySelectorAll("[data-stat-slug]"), function (card) {
              if (card.getAttribute("data-stat-slug") !== slug) return;
              var node = card.querySelector("[data-like-count]");
              var likes = count(data.likes);
              if (node && likes !== null) node.textContent = format(likes);
            });
          })
          .catch(function () {})
          .then(function () {
            button.disabled = false;
          });
      });
    });
  }

  function loadCards(known) {
    if (!cards.length) return Promise.resolve();
    var slugs = [];
    cards.forEach(function (card) {
      var slug = card.getAttribute("data-stat-slug");
      if (slug && slugs.indexOf(slug) === -1) slugs.push(slug);
    });
    if (!slugs.length) return Promise.resolve();
    return fetch("/api/articles?slugs=" + encodeURIComponent(slugs.join(",")), {
      headers: { accept: "application/json" },
    })
      .then(function (response) {
        if (!response.ok) throw new Error("status");
        return response.json();
      })
      .then(function (data) {
        if (!data || data.available !== true || !data.stats) return;
        if (known) data.stats[known.slug] = { views: known.views, likes: known.likes };
        cards.forEach(function (card) {
          var slug = card.getAttribute("data-stat-slug");
          var stat = slug ? data.stats[slug] : null;
          if (!stat) return;
          paintCounts(card, stat.views, stat.likes);
        });
      })
      .catch(function () {});
  }

  function start() {
    setupShare();
    if (!article && !cards.length) return;
    var pending = Promise.resolve(null);
    if (article) {
      var slug = article.getAttribute("data-article-slug");
      if (slug) {
        bindLike(slug);
        pending = fetch("/api/articles/" + encodeURIComponent(slug), {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({ action: "view" }),
        })
          .then(function (response) {
            if (!response.ok) throw new Error("status");
            return response.json();
          })
          .then(function (data) {
            if (!data || data.available !== true) return null;
            var inline = article.querySelector("[data-view-inline]");
            paintCounts(inline, data.views, data.likes);
            paintLike(Boolean(data.liked), data.likes);
            return { slug: slug, views: data.views, likes: data.likes };
          })
          .catch(function () {
            return null;
          });
      }
    }
    pending.then(function (known) {
      return loadCards(known);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
