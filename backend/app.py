from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from database import init_db, add_user, verify_user, add_comment, get_comments_for_video, get_user_id_by_username, get_username_by_id, update_username
import requests
import os

app = Flask(__name__, static_folder='../build-obfuscated')
CORS(app)


init_db()


@app.route('/')
def serve_index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def serve_static_files(path):
    if '.' not in path:
        path = f"{path}.html"
    return send_from_directory(app.static_folder, path)

@app.route('/db_signup', methods=['POST'])
def db_signup():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify(message='Username and password are required.'), 400

    if add_user(username, password):
        return jsonify(message='User created successfully!'), 201
    else:
        return jsonify(message='Username already exists.'), 409

@app.route('/db_signin', methods=['POST'])
def db_signin():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify(message='Username and password are required.'), 400

    if verify_user(username, password):
        user_id = get_user_id_by_username(username)
        return jsonify(message='Signed in successfully!', user_id=user_id), 200
    else:
        return jsonify(message='Invalid username or password.'), 401

@app.route('/add_comment', methods=['POST'])
def post_comment():
    data = request.get_json()
    user_id = data.get('user_id')
    video_id = data.get('video_id')
    comment_text = data.get('comment_text')

    if not user_id or not video_id or not comment_text:
        return jsonify(message='User ID, Video ID, and comment text are required.'), 400
    
    try:
        add_comment(user_id, video_id, comment_text)
        return jsonify(message='Comment added successfully!'), 201
    except Exception as e:
        return jsonify(message=f'Error adding comment: {str(e)}'), 500

@app.route('/get_comments/<video_id>', methods=['GET'])
def get_comments(video_id):
    comments = get_comments_for_video(video_id)
    return jsonify(comments), 200

@app.route('/user/<user_id>', methods=['GET'])
def get_user_data(user_id):
    username = get_username_by_id(user_id)
    if username:
        return jsonify(username=username), 200
    return jsonify(message='User not found.'), 404

@app.route('/user/<user_id>', methods=['PUT'])
def put_user_data(user_id):
    data = request.get_json()
    new_username = data.get('username')

    if not new_username:
        return jsonify(message='New username is required.'), 400

    if update_username(user_id, new_username):
        return jsonify(message='Username updated successfully!'), 200
    return jsonify(message='Failed to update username or username already exists.'), 409

@app.route('/anime/source/<anime_id>/<episode>/<provider>', methods=['GET'])
def get_anime_source(anime_id, episode, provider):
    api_url = f'https://vampanime.com/api/websiteapi/anime/watch/{anime_id}/episodes/{episode}?provider={provider}'
    try:
        resp = requests.get(api_url)
        resp.raise_for_status()
        data = resp.json()
        if provider == 'animepahe':
            return jsonify(data['sources'][2]['url'].replace("https://vampanime.com/api/proxy?url=", "https://proxy.vampanime.com/?url="))
        elif provider == 'zoro':
            return jsonify(data['sources'][0]['url'])
        else:
            return jsonify('invalid provider')
    except requests.exceptions.RequestException as e:
        return jsonify({'error': str(e)}), 500
    
@app.route('/anime/episodes/<anime_id>', methods=['GET'])
def get_anime_episodes(anime_id):
    api_url = f'https://vampanime.com/api/websiteapi/anime/info/{anime_id}/episodes'
    try:
        resp = requests.get(api_url)
        resp.raise_for_status()
        return jsonify(resp.json())
    except requests.exceptions.RequestException as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # DO NOT REMOVE
    # this is to start at port 8000 at default (since i have localhost:8000 added in CORS for proxy)
    # and so pm2 can start it on another port (8000 is in use on vps)
    port = int(os.getenv("PORT", 8000))
    app.run(host='0.0.0.0', debug=True, port=port)
