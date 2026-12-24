<!-- 원문: https://git-scm.com/docs/git-gui | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-gui(1)

## 이름

git-gui - Git용 이식 가능한 그래픽 인터페이스

## 개요

```text
git gui [<command>] [<arguments>]
```

## 설명

Tcl/Tk 기반의 Git 그래픽 사용자 인터페이스입니다. *git gui*는 사용자가 새 커밋을 만들고, 기존 커밋을 수정하고, 브랜치를 생성하고, 로컬 병합을 수행하고, 원격 저장소로 페치/푸시하여 저장소를 변경할 수 있게 하는 데 중점을 둡니다.

*gitk*와 달리 *git gui*는 커밋 생성과 단일 파일 주석에 중점을 두며 프로젝트 이력을 표시하지 않습니다. 그러나 *git gui* 안에서 *gitk* 세션을 시작하는 메뉴 동작을 제공합니다.

*git gui*는 널리 사용되는 모든 UNIX 시스템, Mac OS X, Windows(Cygwin과 MSYS 모두)에서 동작하는 것으로 알려져 있습니다. 가능한 한 OS별 사용자 인터페이스 지침을 따르므로 *git gui*는 사용자에게 상당히 네이티브에 가까운 인터페이스가 됩니다.

## 명령

blame

:   주어진 버전(지정하지 않으면 작업 디렉터리)에서 지정한 파일의 blame 뷰어를 시작합니다.

browser

:   지정한 커밋의 모든 파일을 보여 주는 트리 브라우저를 시작합니다. 브라우저에서 선택한 파일은 blame 뷰어에서 열립니다.

citool

:   *git gui*를 시작하고, 커밋을 정확히 하나 만든 다음 종료하여 셸로 돌아가도록 합니다. 인터페이스가 커밋 동작으로만 제한되어 애플리케이션의 시작 시간이 약간 줄어들고 메뉴 모음이 단순해집니다.

version

:   현재 실행 중인 *git gui*의 버전을 표시합니다.

## 예제

`git gui blame Makefile`

:   현재 작업 디렉터리에 있는 *Makefile* 파일의 내용을 표시하고, 각 줄의 원래 작성자와 그 줄을 현재 위치로 옮긴 사람 모두에 대한 주석을 제공합니다. 커밋되지 않은 파일에 주석이 달리며, 커밋되지 않은 변경 사항(있는 경우)은 명시적으로 *Not Yet Committed*에 귀속됩니다.

`git gui blame v0.99.8 Makefile`

:   리비전 *v0.99.8*의 *Makefile* 내용을 표시하고 각 줄에 대한 주석을 제공합니다. 위의 예와 달리 파일은 작업 디렉터리가 아니라 객체 데이터베이스에서 읽습니다.

`git gui blame --line=100 Makefile`

:   위에서 설명한 대로 주석을 불러오고, *100*번째 줄이 가운데에 오도록 보기를 자동으로 스크롤합니다.

`git gui citool`

:   커밋 하나를 만들고 완료되면 셸로 돌아갑니다. 커밋을 만드는 것 외의 방법으로 창을 닫으면 이 명령은 0이 아닌 종료 코드를 반환합니다.

`git gui citool --amend`

:   인터페이스의 *Amend Last Commit* 모드로 자동으로 들어갑니다.

`git gui citool --nocommit`

:   일반 citool처럼 동작하지만, 커밋을 만드는 대신 단순히 종료 코드 0으로 종료합니다. 인덱스에 병합되지 않은 항목이 없는지는 여전히 확인하므로 [git-mergetool(1)](git-mergetool.md)의 GUI 버전으로 사용할 수 있습니다.

`git citool`

:   위의 `git gui citool`과 같습니다.

`git gui browser maint`

:   *maint* 브랜치의 트리에 대한 브라우저를 표시합니다. 브라우저에서 선택한 파일은 내부 blame 뷰어로 볼 수 있습니다.

## 함께 보기

[gitk(1)](gitk.md)

:   Git 저장소 브라우저입니다. 브랜치, 커밋 이력, 파일 차이를 표시합니다. gitk는 *git gui*의 Repository Visualize 동작으로 시작되는 유틸리티입니다.

## 기타

*git gui*는 실제로는 독립 프로젝트로 유지 관리되지만, 최종 사용자의 편의를 위해 안정 버전이 Git 제품군의 일부로 배포됩니다.

*git gui* 프로젝트의 공식 저장소는 다음에서 찾을 수 있습니다.

```text
https://github.com/j6t/git-gui
```

## GIT

[git(1)](git.md) 모음의 일부입니다.
