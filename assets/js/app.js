const cl = console.log;
const spinner = document.getElementById('spinner');
const BASE_URL = `https://jsonplaceholder.typicode.com`;
const POST_URL = `${BASE_URL}/posts`;

const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');

let postsArr = [];
let updateId = null;

function snackbar(msg, icon) {
    Swal.fire({ title: msg, icon: icon, timer: 3000 });
}

fetchPosts();

function createPostCards(arr) {
    const postContainer = document.getElementById('postContainer');
    let result = arr.map(post => `
        <div class="col-md-6" id='${post.id}'>
            <div class="card h-100 shadow-sm border-0 mb-3">
                <div class="card-header bg-white border-0 pt-3">
                    <h5 class="text-primary">${post.title}</h5>
                </div>
                <div class="card-body">
                    <p class="text-secondary">${post.body}</p>
                </div>
                <div class="card-footer bg-white border-0 d-flex justify-content-between pb-3">
                    <button onclick="onEdit(this)" class="btn btn-sm btn-outline-info">Edit</button>
                    <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                </div>
            </div>
        </div>
    `).join('');
    postContainer.innerHTML = result;
}

function fetchPosts() {
    spinner.classList.remove('d-none');
    let xhr = new XMLHttpRequest();
    xhr.open('GET', POST_URL);
    xhr.send(null);
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let data = JSON.parse(xhr.response);
            createPostCards(data.reverse());
            spinner.classList.add('d-none');
        } else {
            spinner.classList.add('d-none');
            snackbar('Something went wrong', 'error');
        }
    };
}

function onPostSubmit(eve) {
    eve.preventDefault();
    let POST_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };

    spinner.classList.remove('d-none');
    let xhr = new XMLHttpRequest();
    xhr.open('POST', POST_URL);
    xhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8');
    xhr.send(JSON.stringify(POST_OBJ));

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response);
            postForm.reset();
            let col = document.createElement('div');
            col.className = 'col-md-6';
            col.id = res.id;
            col.innerHTML = `
                <div class="card h-100 shadow-sm border-0 mb-3">
                    <div class="card-header bg-white border-0 pt-3">
                        <h5 class="text-primary">${POST_OBJ.title}</h5>
                    </div>
                    <div class="card-body">
                        <p class="text-secondary">${POST_OBJ.body}</p>
                    </div>
                    <div class="card-footer bg-white border-0 d-flex justify-content-between pb-3">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-info">Edit</button>
                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            `;
            document.getElementById('postContainer').prepend(col);
            spinner.classList.add('d-none');
            snackbar('Post created successfully!', 'success');
        } else {
            spinner.classList.add('d-none');
        }
    };
}

function onEdit(ele) {
    updateId = ele.closest('.col-md-6').id;
    let xhr = new XMLHttpRequest();
    xhr.open('GET', `${BASE_URL}/posts/${updateId}`);
    xhr.send(null);
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response);
            titleControl.value = res.title;
            bodyControl.value = res.body;
            userIdControl.value = res.userId;
            addPostBtn.classList.add('d-none');
            updatePostBtn.classList.remove('d-none');
        }
    };
}

function onUpdatePost() {
    let UPDATE_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };
    spinner.classList.remove('d-none');
    let xhr = new XMLHttpRequest();
    xhr.open('PATCH', `${BASE_URL}/posts/${updateId}`);
    xhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8');
    xhr.send(JSON.stringify(UPDATE_OBJ));

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let card = document.getElementById(updateId);
            card.querySelector('h5').innerHTML = UPDATE_OBJ.title;
            card.querySelector('p').innerHTML = UPDATE_OBJ.body;
            postForm.reset();
            updateId = null;
            addPostBtn.classList.remove('d-none');
            updatePostBtn.classList.add('d-none');
            spinner.classList.add('d-none');
            snackbar('Post updated successfully!', 'success');
        }
    };
}

function onRemove(ele) {
    let REMOVE_ID = ele.closest('.col-md-6').id;
    Swal.fire({
        title: 'Are you sure?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove'
    }).then(result => {
        if (result.isConfirmed) {
            spinner.classList.remove('d-none');
            let xhr = new XMLHttpRequest();
            xhr.open('DELETE', `${BASE_URL}/posts/${REMOVE_ID}`);
            xhr.send(null);
            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status <= 299) {
                    document.getElementById(REMOVE_ID).remove();
                    spinner.classList.add('d-none');
                    snackbar('Post removed!', 'success');
                }
            };
        }
    });
}

postForm.addEventListener('submit', onPostSubmit);
updatePostBtn.addEventListener('click', onUpdatePost);