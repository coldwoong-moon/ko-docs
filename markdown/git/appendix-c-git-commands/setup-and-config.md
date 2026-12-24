<!-- 원문: https://git-scm.com/book/en/v2/Appendix-C%3A-Git-Commands-Setup-and-Config | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# 설치와 설정

정말 많이 사용하는 명령어가 두 개 있다. 바로 `config` 와 `help` 명령이다. 이 명령은 매일 사용한다.

## git config

Git에는 설정할 수 있는 값이 수백 가지에 달한다.
사용자의 취향에 따라 다르게 동작하도록 설정할 수 있다.
이 명령으로 사용자이름이나 터미널 색깔, 편집기 등을 설정한다.
저장소마다 다르게 혹은 글로벌하게 설정할 수 있는데 각각 설정파일이 다르다.

`git config` 명령은 이 책의 모든 장에서 사용한다.

Git을 처음 사용할 때 이름, 이메일 주소, 편집기는 어떻게 설정하는지는 [Git 최초 설정](../getting-started/first-time-git-setup.md)에서 설명한다.

어떻게 단축 명령어를 만드는지는 [Git Alias](../git-basics/git-aliases.md)에 있다. 매번 긴 옵션을 줄줄 입력하지 않아도 된다.

`git pull` 명령을 실행할 때 `--rebase` 옵션으로 동작하게 하는 방법은 [Rebase 하기](../git-branching/rebasing.md)에 있다.

HTTP 암호를 저장하는 방법은 [Credential 저장소](../git-tools/credential-storage.md)를 보면 된다.

Git에 데이터를 넣고 꺼낼 때 사용하는 Smudge와 Clean 필터를 설정하는 방법은 [키워드 치환](../customizing-git/git-attributes.md#_keyword_expansion)에 있다.

마지막으로 `git config` 명령 자체에 대한 설명은 [Git 설정하기](../customizing-git/git-configuration.md)에 있다.

## git config core.editor commands

[편집기](../getting-started/first-time-git-setup.md#_editor)의 설정 방법과 함께, 다양한 편집기를 아래와 같이 설정할 수 있다.

표 4. `core.editor` 설정 명령 전체 목록

| 편집기 | 설정 명령 |
| --- | --- |
| Atom | `git config --global core.editor "atom --wait"` |
| BBEdit (macOS, with command line tools) | `git config --global core.editor "bbedit -w"` |
| Emacs | `git config --global core.editor emacs` |
| Gedit (Linux) | `git config --global core.editor "gedit --wait --new-window"` |
| Gvim (Windows 64-bit) | `git config --global core.editor "'C:\Program Files\Vim\vim72\gvim.exe' --nofork '%*'"` (아래 노트 참고) |
| Helix | `git config --global core.editor "hx"` |
| Kate (Linux) | `git config --global core.editor "kate --block"` |
| nano | `git config --global core.editor "nano -w"` |
| Notepad (Windows 64-bit) | `git config core.editor notepad` |
| Notepad++ (Windows 64-bit) | `git config --global core.editor "'C:\Program Files\Notepad++\notepad++.exe' -multiInst -notabbar -nosession -noPlugin"` (아래 노트 참고) |
| Scratch (Linux) | `git config --global core.editor "scratch-text-editor"` |
| Sublime Text (macOS) | `git config --global core.editor "/Applications/Sublime\ Text.app/Contents/SharedSupport/bin/subl --new-window --wait"` |
| Sublime Text (Windows 64-bit) | `git config --global core.editor "'C:\Program Files\Sublime Text 3\sublime_text.exe' -w"` (아래 노트 참고) |
| TextEdit (macOS) | `git config --global core.editor "open --wait-apps --new -e"` |
| Textmate | `git config --global core.editor "mate -w"` |
| Textpad (Windows 64-bit) | `git config --global core.editor "'C:\Program Files\TextPad 5\TextPad.exe' -m"` (아래 노트 참고) |
| UltraEdit (Windows 64-bit) | `git config --global core.editor Uedit32` |
| Vim | `git config --global core.editor "vim --nofork"` |
| Visual Studio Code | `git config --global core.editor "code --wait"` |
| VSCodium (Free/Libre Open Source Software Binaries of VSCode) | `git config --global core.editor "codium --wait"` |
| WordPad | `git config --global core.editor "'C:\Program Files\Windows NT\Accessories\wordpad.exe'"` |
| Xi | `git config --global core.editor "xi --wait"` |

참고

Windows 64비트 시스템에서 32비트 편집기를 사용한다면 프로그램은 위 표의 `C:\Program Files\` 가 아니라 `C:\Program Files (x86)\` 에 설치된다.

## git help

`git help` 명령은 Git에 포함된 문서를 보여준다.
이 장에서는 많이 사용하는 것만 간단히 설명한다. `git help <command>` 라고 실행하면 해당 명령어에 어떤 옵션이 있고 어떻게 사용하는지 알려준다.

`git help` 명령은 [도움말 보기](../getting-started/getting-help.md)에 소개한다. `git shell` 을 서버에 설정하는 방법은 [서버 설정하기](../git-on-the-server/setting-up-the-server.md)에서 보여준다.
