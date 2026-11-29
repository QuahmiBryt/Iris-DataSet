import os
import sys
import dulwich.porcelain as porcelain

repo_path = r'd:\Project 1'
remote_url = 'https://github.com/QuahmiBryt/Iris-DataSet.git'

token = sys.argv[1] if len(sys.argv) > 1 else input("Enter your GitHub Personal Access Token (PAT): ").strip()

if not token:
    print("Error: No token provided.")
    sys.exit(1)

auth_url = f"https://{token}@github.com/QuahmiBryt/Iris-DataSet.git"

print(f"Pushing main branch to {remote_url}...")
try:
    porcelain.push(repo_path, auth_url, 'refs/heads/main', force=True)
    print("\nSUCCESS: Repository successfully pushed to GitHub!")
    print("View it online at: https://github.com/QuahmiBryt/Iris-DataSet")
except Exception as e:
    print(f"\nPush failed: {e}")
