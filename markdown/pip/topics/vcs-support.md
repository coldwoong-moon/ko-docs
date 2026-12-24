<!-- 원문: https://pip.pypa.io/en/stable/topics/vcs-support.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# VCS 지원

Pip은 여러 버전 관리 시스템(VCS)에서 설치하는 것을 지원합니다. 이 지원을 사용하려면 (사용하는 버전 관리 시스템의) 작동하는 실행 파일이 있어야 합니다. URL 접두사를 통해 사용합니다.

- Git -- `git+`
- Mercurial -- `hg+`
- Subversion -- `svn+`
- Bazaar -- `bzr+`

VCS 요구 사항의 일반적인 형식은 `ProjectName @ VCS_URL`입니다. 예:

```text
MyProject @ git+https://git.example.com/MyProject
MyProject[extra] @ git+https:/git.example.com/MyProject
```

이것은 [직접 URL](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers "(pypug에서)") 요구 사항 구문입니다. `MyProject @` 부분을 제거하고 VCS URL만 제공하는 것도 허용됩니다.

```text
git+https://git.example.com/MyProject
```

이는 pip 고유의 확장입니다. 이 형식은 pip이 프로젝트 이름을 미리 알 필요가 없는 한 사용할 수 있습니다. pip은 [편집 가능한 VCS 설치](#editable-vcs-installs)의 경우를 제외하고 일반적으로 프로젝트 이름을 추론할 수 있습니다. 또한 VCS URL만 사용하면 extras를 요청할 수 없습니다.

## 지원되는 VCS

### Git

지원되는 스킴은 `git+file`, `git+https`, `git+ssh`, `git+http`, `git+git`, `git`입니다. 지원되는 형식의 예는 다음과 같습니다.

```text
MyProject @ git+ssh://git@git.example.com/MyProject
MyProject @ git+file:///home/user/projects/MyProject
MyProject @ git+https://git.example.com/MyProject
```

경고

`git`, `git+git`, `git+http` 스킴의 사용은 권장하지 않습니다. 앞의 두 개는 인증이 없는 [Git 프로토콜](https://git-scm.com/book/en/v2/Git-on-the-Server-The-Protocols)을 사용하며, HTTP는 TLS 기반 암호화가 없어 안전하지 않습니다.

브랜치 이름, 커밋 해시, 태그 이름 같은 “git ref”를 지정할 수도 있습니다.

```text
MyProject @ git+https://git.example.com/MyProject.git@master
MyProject @ git+https://git.example.com/MyProject.git@v1.0
MyProject @ git+https://git.example.com/MyProject.git@da39a3ee5e6b4b0d3255bfef95601890afd80709
MyProject @ git+https://git.example.com/MyProject.git@refs/pull/123/head
```

커밋 해시를 전달할 때는 부분 해시보다 전체 해시를 지정하는 것이 좋습니다. 전체 해시를 사용하면 pip이 (네트워크 호출을 줄이는 등) 더 효율적으로 작동할 수 있기 때문입니다.

Pip은 Git 2.17 이상을 사용할 때 기본적으로 부분 복제를 요청하며, git이 부분 복제 지원을 알리는지 감지합니다. Git 서버나 네트워크 구성이 부분 복제를 지원한다고 잘못 알리지만 실제로는 지원하지 않는다면, `PIP_NO_PARTIAL_CLONE_FOR_BROKEN_GIT_SERVER=1`을 설정하여 pip이 그 알림을 무시하고 전체 복제를 사용하도록 강제할 수 있습니다.

### Mercurial

지원되는 스킴은 `hg+file`, `hg+http`, `hg+https`, `hg+ssh`, `hg+static-http`입니다. 지원되는 형식의 예는 다음과 같습니다.

```python
MyProject @ hg+http://hg.myproject.org/MyProject
MyProject @ hg+https://hg.myproject.org/MyProject
MyProject @ hg+ssh://hg.myproject.org/MyProject
MyProject @ hg+file:///home/user/projects/MyProject
```

리비전 번호, 리비전 해시, 태그 이름, 로컬 브랜치 이름을 지정할 수도 있습니다.

```text
MyProject @ hg+http://hg.example.com/MyProject@da39a3ee5e6b
MyProject @ hg+http://hg.example.com/MyProject@2019
MyProject @ hg+http://hg.example.com/MyProject@v1.0
MyProject @ hg+http://hg.example.com/MyProject@special_feature
```

### Subversion

지원되는 스킴은 `svn`, `svn+svn`, `svn+http`, `svn+https`, `svn+ssh`입니다. 지원되는 형식의 예는 다음과 같습니다.

```text
MyProject @ svn+https://svn.example.com/MyProject
MyProject @ svn+ssh://svn.example.com/MyProject
MyProject @ svn+ssh://user@svn.example.com/MyProject
```

다음과 같이 SVN URL에 특정 리비전을 지정할 수도 있습니다.

```text
-e MyProject @ svn+http://svn.example.com/svn/MyProject/trunk@2019
-e MyProject @ svn+http://svn.example.com/svn/MyProject/trunk@{20080101}
```

Subversion에서 특정 리비전을 사용하려면 [편집 가능한 VCS 설치](#editable-vcs-installs)를 사용해야 합니다.

### Bazaar

지원되는 스킴은 `bzr+http`, `bzr+https`, `bzr+ssh`, `bzr+sftp`, `bzr+ftp`, `bzr+lp`입니다. 지원되는 형식은 다음과 같습니다.

```text
MyProject @ bzr+http://bzr.example.com/MyProject/trunk
MyProject @ bzr+sftp://user@example.com/MyProject/trunk
MyProject @ bzr+ssh://user@example.com/MyProject/trunk
MyProject @ bzr+ftp://user@example.com/MyProject/trunk
MyProject @ bzr+lp:MyProject
```

태그나 리비전은 다음과 같이 설치할 수 있습니다.

```text
MyProject @ bzr+https://bzr.example.com/MyProject/trunk@2019
MyProject @ bzr+http://bzr.example.com/MyProject/trunk@v1.0
```

## 편집 가능한 VCS 설치

VCS 프로젝트는 ([--editable](../cli/pip_install.md#install-editable) 옵션을 사용하여) [편집 가능 모드](local-project-installs.md#editable-installs)로 설치하거나 그렇지 않게 설치할 수 있습니다.

편집 가능 모드에서는 pip이 VCS 복제 위치를 결정할 수 있도록 직접 URL(`MyProject @ URL`) 형식을 사용하여 프로젝트 이름을 미리 제공해야 합니다.

- (편집 가능한 설치의) 기본 복제 위치는 다음과 같습니다.

  - 가상 환경에서는 `<venv path>/src/SomeProject`
  - 전역 Python 설치에서는 `<cwd>/src/SomeProject`

  [--src](../cli/pip_install.md#install-src) 옵션을 사용하여 이 위치를 수정할 수 있습니다.
- 편집 가능하지 않은 설치의 경우, 프로젝트는 임시 디렉터리에서 로컬로 빌드된 다음 정상적으로 설치됩니다.

요구를 충족하는 버전의 패키지가 이미 설치되어 있으면 `--upgrade` 플래그 없이는 VCS 소스가 이를 덮어쓰지 않습니다. 또한 pip은 VCS 요구 사항에 어떤 조치를 취할지 결정할 때 (커밋 자체가 아니라) 대상 리비전의 패키지 버전을 확인합니다.

## URL 프래그먼트

Python 패키지가 VCS 디렉터리의 루트에 없는 경우, pip은 VCS URL의 `subdirectory` 프래그먼트에서 패키지 경로를 확인합니다.

참고

Pip은 “프로젝트 이름”을 지정하는 `egg` 프래그먼트도 지원합니다. 이는 레거시 기능이며, [직접 URL](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers "(pypug에서)") 형식을 사용하는 것이 좋습니다.

`egg` 프래그먼트는 **반드시** 순수한 [프로젝트 이름](https://packaging.python.org/en/latest/specifications/name-normalization/#name-normalization "(pypug에서)")이어야 합니다. 그 밖의 것은 작동이 보장되지 않습니다.

예시

저장소 레이아웃이 다음과 같다고 합시다.

```python
pkg_dir
├── setup.py  # setup.py for package "pkg"
└── some_module.py
other_dir
└── some_file
some_other_file
```

이 저장소에서 설치하려면 구문은 다음과 같습니다.

LinuxMacOSWindows

```console
$ python -m pip install "pkg @ vcs+protocol://repo_url/#subdirectory=pkg_dir"
```

```console
$ python -m pip install "pkg @ vcs+protocol://repo_url/#subdirectory=pkg_dir"
```

```doscon
C:> py -m pip install "pkg @ vcs+protocol://repo_url/#subdirectory=pkg_dir"
```

또는:

LinuxMacOSWindows

```console
$ python -m pip install -e "pkg @ vcs+protocol://repo_url/#subdirectory=pkg_dir"
```

```console
$ python -m pip install -e "pkg @ vcs+protocol://repo_url/#subdirectory=pkg_dir"
```

```doscon
C:> py -m pip install -e "pkg @ vcs+protocol://repo_url/#subdirectory=pkg_dir"
```
