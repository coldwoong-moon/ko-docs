<!-- 원문: https://git-scm.com/book/en/v2/Appendix-C%3A-Git-Commands-Getting-and-Creating-Projects | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# 프로젝트 가져오기와 생성하기

Git 저장소는 두 가지 방법으로 만든다.
네트워크 어딘가에 있는 저장소를 복사해오거나 기존 프로젝트 디렉토리에서 저장소를 새로 생성할 수 있다.

## git init

프로젝트 디렉토리로 가서 `git init` 이라고 실행한다. 디렉토리에 Git 저장소가 새로 만들어지고 프로젝트를 버전 관리할 수 있다.

[Git 저장소 만들기](../git-basics/getting-a-git-repository.md)에서 로컬에 저장소를 만드는 방법을 설명한다.

기본 브랜치 이름을 “master” 에서 다른 이름으로 변경하는 방법은 [리모트 브랜치](../git-branching/remote-branches.md)에서 간단히 소개한다.

[서버에 Bare 저장소 넣기](../git-on-the-server/getting-git-on-a-server.md#_bare_repo)를 보면 Bare 저장소를 만드는 방법이 나와 있다.

마지막으로 `git init` 명령을 실행하면 내부에서 어떤 일이 일어나는 지 [Plumbing 명령과 Porcelain 명령](../git-internals/plumbing-and-porcelain.md)에서 설명한다.

## git clone

`git clone` 은 사실 다른 명령어를 몇 개 실행한다.
디렉토리를 만들고 디렉토리로 들어가고 나서 `git init` 명령으로 빈 Git 저장소를 만든다. 그다음 입력한 URL을 `origin` 이라는(기본값) 이름의 리모트로 추가하고(`git remote add`) `git fetch` 명령으로 리모트 저장소에서 데이터를 가져온다. 마지막으로 최종 커밋을 워킹 디렉토리에 Checkout 한다(`git checkout`).

`git clone` 명령은 이 책 어디에서나 볼 수 있는 명령이지만 가장 설명이 잘된 몇 곳을 소개한다.

이 명령은 [기존 저장소를 Clone 하기](../git-basics/getting-a-git-repository.md#_git_cloning)에서 설명했고 바로 따라 할 수 있는 예제도 보여준다.

`--bare` 옵션을 주고 워킹 디렉토리 없는 Git 저장소를 복사하는 방법을 [서버에 Git 설치하기](../git-on-the-server/getting-git-on-a-server.md)에서 다룬다.

Bundle 파일로 된 Git 저장소를 다시 풀 수도 있는데 [Bundle](../git-tools/bundling.md)에서 소개한다.

마지막으로 `--recursive` 옵션으로 Clone 할 때 서브모듈까지 Clone 하는 방법은 [서브모듈 포함한 프로젝트 Clone](../git-tools/submodules.md#_cloning_submodules)에서 설명한다.

이 명령은 여기에 정리한 부분 이외에서도 많은 곳에서 사용했지만, 차근차근 잘 설명한 곳으로 정리했다.
