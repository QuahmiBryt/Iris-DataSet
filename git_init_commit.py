import os
import dulwich.porcelain as porcelain
from dulwich.repo import Repo

repo_path = r'd:\Project 1'

print("1. Initializing Git repository...")
if not os.path.exists(os.path.join(repo_path, '.git')):
    repo = porcelain.init(repo_path)
    print("Repository initialized.")
else:
    repo = Repo(repo_path)
    print("Existing repository opened.")

print("2. Staging files (respecting .gitignore)...")
# porcelain.add stages files while respecting .gitignore
staged = porcelain.add(repo_path)
print("Staged paths count:", len(staged) if staged else "all")

print("3. Creating initial commit...")
status = porcelain.status(repo_path)
print("Untracked / unstaged summary:", len(status.untracked), "untracked files")

commit_id = porcelain.commit(
    repo_path,
    message=b"feat: complete IRIS Intelligence Lab platform\n\nFull-stack Machine Learning application for Iris flower classification with React 19, TypeScript, Vite, Tailwind CSS, Recharts, FastAPI, and Scikit-Learn.",
    author=b"QuahmiBryt <quahm@users.noreply.github.com>",
    committer=b"QuahmiBryt <quahm@users.noreply.github.com>"
)
print("Commit created successfully:", commit_id.decode())

# Set branch to main
repo.refs[b'refs/heads/main'] = commit_id
repo.refs.set_symbolic_ref(b'HEAD', b'refs/heads/main')
print("HEAD points to refs/heads/main.")

# Set remote origin
config = repo.get_config()
config.set((b'remote', b'origin'), b'url', b'https://github.com/QuahmiBryt/Iris-DataSet.git')
config.set((b'remote', b'origin'), b'fetch', b'+refs/heads/*:refs/remotes/origin/*')
config.write_to_path()
print("Remote 'origin' set to https://github.com/QuahmiBryt/Iris-DataSet.git")

print("\n>>> Local repository is fully prepared with commit and main branch! <<<")
