<!-- 원문: https://git-scm.com/docs/git-mailsplit | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-mailsplit(1)

## 이름

git-mailsplit - 간단한 UNIX mbox 분할 프로그램

## 개요

```text
git mailsplit [-b] [-f<nn>] [-d<prec>] [--keep-cr] [--mboxrd]
                -o<directory> [--] [(<mbox>|<Maildir>)…]
```

## 설명

mbox 파일이나 Maildir을 지정한 디렉터리 안의 파일 목록 "0001" "0002" .. 로 분할하여 거기서 추가로 처리할 수 있게 합니다.

!!! important "Important"

    Maildir 분할은 패치를 올바른 순서로 출력하기 위해 파일 이름이 정렬되어 있다는 점에 의존합니다.

## 옵션

`<mbox>`

:   분할할 mbox 파일입니다. 지정하지 않으면 표준 입력에서 mbox를 읽습니다.

`<Maildir>`

:   분할할 Maildir의 루트입니다. 이 디렉터리에는 cur, tmp, new 하위 디렉터리가 있어야 합니다.

`-o<directory>`

:   개별 메시지를 저장할 디렉터리입니다.

`-b`

:   파일이 From 줄로 시작하지 않으면 오류를 내는 대신 단일 메일 메시지로 간주합니다.

`-d<prec>`

:   생성되는 파일 이름에 앞을 0으로 채운 기본 4자리 대신 다른 자릿수를 지정할 수 있습니다.

`-f<nn>`

:   처음 &lt;nn&gt;개의 번호를 건너뜁니다. 예를 들어 -f3을 지정하면 0004부터 번호를 매깁니다.

`--keep-cr`

:   `\r\n`으로 끝나는 줄에서 `\r`을 제거하지 않습니다.

`--mboxrd`

:   입력이 "mboxrd" 형식이며 "^&gt;+From " 줄 이스케이프를 되돌립니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
