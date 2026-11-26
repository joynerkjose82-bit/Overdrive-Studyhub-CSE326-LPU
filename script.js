// Team Overdrive 3.0 - CSE326 Project

var currentGroup = "All";
var sortByVotes = false;

// Load saved student details if entered previously
document.getElementById("studentName").value = localStorage.getItem("savedName") || "";
document.getElementById("studentId").value = localStorage.getItem("savedId") || "";

function saveStudent() {
  localStorage.setItem("savedName", document.getElementById("studentName").value);
  localStorage.setItem("savedId", document.getElementById("studentId").value);
}

function getCurrentStudent() {
  var name = document.getElementById("studentName").value.trim();
  var regId = document.getElementById("studentId").value.trim();

  if (name == "" || regId == "") {
    alert("Please enter your Name and Registration ID in the top-right corner first!");
    return null;
  }
  saveStudent();
  return name + " (" + regId + ")";
}

var saved = localStorage.getItem("studyHubData_v2");
var posts = [];

if (saved != null) {
  posts = JSON.parse(saved);
} else {
  posts = [
    {
      author: "Joyner (12624019)",
      time: "Today, 10:30 AM",
      subject: "CSE326",
      title: "Difference between id and class selectors in CSS?",
      body: "While designing our project layout, when should we use #id versus .class? Can one HTML element have both?",
      votes: 6,
      solved: true,
      replies: [
        "Disha (12623058): Yes, an element can have both! Use id for a single unique element and class when styling multiple elements."
      ]
    },
    {
      author: "Disha (12623058)",
      time: "Today, 11:15 AM",
      subject: "INT108",
      title: "Why does my Python dictionary throw a KeyError?",
      body: "I am trying to access student marks from a dictionary using square brackets, and it crashes if the key is missing.",
      votes: 4,
      solved: false,
      replies: [
        "Joyner (12624019): Use dict.get('key') instead of dict['key'] so it returns None instead of crashing."
      ]
    },
    {
      author: "Joyner (12624019)",
      time: "Yesterday, 5:45 PM",
      subject: "ECE120",
      title: "Role of capacitor filter in a full-wave bridge rectifier?",
      body: "Can someone summarize in two lines how the capacitor reduces ripple voltage in our lab circuit?",
      votes: 5,
      solved: true,
      replies: []
    }
  ];
}

function save() {
  localStorage.setItem("studyHubData_v2", JSON.stringify(posts));
}

function setGroup(groupName, btn) {
  currentGroup = groupName;
  var allBtns = document.getElementsByClassName("group-btn");
  for (var i = 0; i < allBtns.length; i++) {
    allBtns[i].className = "group-btn";
  }
  btn.className = "group-btn active";
  renderFeed();
}

function toggleSort() {
  sortByVotes = !sortByVotes;
  var btn = document.getElementById("sortBtn");
  if (sortByVotes) {
    btn.innerHTML = "Sort by: Top Votes";
  } else {
    btn.innerHTML = "Sort by: Newest";
  }
  renderFeed();
}

function updateStats() {
  var total = posts.length;
  var solved = 0;
  for (var i = 0; i < posts.length; i++) {
    if (posts[i].solved == true) {
      solved++;
    }
  }
  document.getElementById("totalCount").innerHTML = total;
  document.getElementById("solvedCount").innerHTML = solved;
  document.getElementById("openCount").innerHTML = total - solved;
}

function renderFeed() {
  updateStats();
  var listDiv = document.getElementById("postsList");
  var query = document.getElementById("searchBox").value.toLowerCase();
  var status = document.getElementById("statusFilter").value;
  listDiv.innerHTML = "";

  var displayList = posts.slice();
  if (sortByVotes) {
    displayList.sort(function(a, b) {
      return b.votes - a.votes;
    });
  }

  for (var i = 0; i < displayList.length; i++) {
    var p = displayList[i];
    var realIndex = posts.indexOf(p);

    var matchGroup = (currentGroup == "All" || p.subject == currentGroup);
    var matchStatus = (status == "All") || (status == "Solved" && p.solved) || (status == "Open" && !p.solved);
    var matchText = (p.title.toLowerCase().indexOf(query) != -1 || p.body.toLowerCase().indexOf(query) != -1);

    if (matchGroup && matchStatus && matchText) {
      var firstLetter = p.author.charAt(0).toUpperCase();
      var solvedTag = "";
      if (p.solved) {
        solvedTag = "<span class='solved-badge'>Solved</span>";
      }

      var repHTML = "";
      for (var j = 0; j < p.replies.length; j++) {
        repHTML += "<div class='reply-line'>" + p.replies[j] + "</div>";
      }

      listDiv.innerHTML +=
        "<div class='card'>" +
          "<div class='card-top'>" +
            "<div class='author-info'>" +
              "<div class='avatar'>" + firstLetter + "</div>" +
              "<div><b>" + p.author + "</b><br><span style='font-size:11px;color:gray;'>" + p.time + "</span></div>" +
            "</div>" +
            "<div><span class='sub-badge'>" + p.subject + "</span>" + solvedTag + "</div>" +
          "</div>" +
          "<h4>" + p.title + "</h4>" +
          "<p>" + p.body + "</p>" +
          "<div class='action-row'>" +
            "<button onclick='votePost(" + realIndex + ", 1)'>▲ Upvote (" + p.votes + ")</button>" +
            "<button onclick='votePost(" + realIndex + ", -1)'>▼ Downvote</button>" +
            "<button onclick='toggleSolved(" + realIndex + ")'>Toggle Solved</button>" +
            "<button onclick='deletePost(" + realIndex + ")'>Delete</button>" +
          "</div>" +
          "<div class='replies-box'>" +
            "<b>Replies (" + p.replies.length + "):</b>" +
            repHTML +
            "<div class='reply-form'>" +
              "<input type='text' id='repInput_" + realIndex + "' placeholder='Add an answer or comment...'>" +
              "<button class='btn-reply' onclick='addReply(" + realIndex + ")'>Reply</button>" +
            "</div>" +
          "</div>" +
        "</div>";
    }
  }
}

function publishPost(e) {
  e.preventDefault();
  var user = getCurrentStudent();
  if (user == null) {
    return;
  }

  var sub = document.getElementById("postSubject").value;
  var title = document.getElementById("postTitle").value;
  var body = document.getElementById("postBody").value;

  var newObj = {
    author: user,
    time: "Just now",
    subject: sub,
    title: title,
    body: body,
    votes: 0,
    solved: false,
    replies: []
  };

  posts.unshift(newObj);
  save();

  document.getElementById("postTitle").value = "";
  document.getElementById("postBody").value = "";
  renderFeed();
}

function votePost(index, change) {
  posts[index].votes = posts[index].votes + change;
  save();
  renderFeed();
}

function toggleSolved(index) {
  posts[index].solved = !posts[index].solved;
  save();
  renderFeed();
}

function deletePost(index) {
  posts.splice(index, 1);
  save();
  renderFeed();
}

function addReply(index) {
  var input = document.getElementById("repInput_" + index);
  var user = getCurrentStudent();
  if (user == null) {
    return;
  }

  if (input.value != "") {
    posts[index].replies.push(user + ": " + input.value);
    save();
    renderFeed();
  }
}

renderFeed();