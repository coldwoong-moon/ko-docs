<!-- 원문: https://git-scm.com/docs/git-column | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-column(1)

## 이름

git-column - 데이터를 여러 열로 표시하기

## 개요

```text
git column [--command=<name>] [--[raw-]mode=<mode>] [--width=<width>]
             [--indent=<string>] [--nl=<string>] [--padding=<n>]
```

## 설명

이 명령은 표준 입력의 줄을 여러 열이 있는 표로 서식화합니다. 각 입력 줄은 표의 셀 하나를 차지합니다. 다른 git 명령이 출력을 여러 열로 서식화하기 위해 내부적으로 사용합니다.

## 옵션

`--command=<name>`

:   구성 변수 column.&lt;name&gt;과 column.ui를 사용하여 레이아웃 모드를 조회합니다.

`--mode=<mode>`

:   레이아웃 모드를 지정합니다. 옵션 구문은 [git-config(1)](git-config.md)의 구성 변수 column.ui를 참고하세요.

`--raw-mode=<n>`

:   --mode와 같지만 숫자로 인코딩된 모드를 받습니다. 이는 주로 레이아웃 모드를 이미 파싱한 다른 명령에서 사용합니다.

`--width=<width>`

:   터미널 너비를 지정합니다. 기본적으로 *git column*은 터미널 너비를 감지하며, 감지할 수 없으면 80을 사용합니다.

`--indent=<string>`

:   각 줄의 시작 부분에 출력할 문자열입니다.

`--nl=<string>`

:   줄바꿈 문자를 포함하여 각 줄의 끝에 출력할 문자열입니다.

`--padding=<N>`

:   열 사이의 공백 수입니다. 기본값은 공백 하나입니다.

## 예제

열 우선으로 데이터 서식화하기:

```text
$ seq 1 24 | git column --mode=column --padding=5
1      4      7      10     13     16     19     22
2      5      8      11     14     17     20     23
3      6      9      12     15     18     21     24
```

행 우선으로 데이터 서식화하기:

```text
$ seq 1 21 | git column --mode=row --padding=5
1      2      3      4      5      6      7
8      9      10     11     12     13     14
15     16     17     18     19     20     21
```

열 너비가 서로 다른 표로 일부 태그 나열하기:

```text
$ git tag --list 'v2.4.*' --column=row,dense
v2.4.0  v2.4.0-rc0  v2.4.0-rc1  v2.4.0-rc2  v2.4.0-rc3
v2.4.1  v2.4.10     v2.4.11     v2.4.12     v2.4.2
v2.4.3  v2.4.4      v2.4.5      v2.4.6      v2.4.7
v2.4.8  v2.4.9
```

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

column.ui

:   지원되는 명령이 열로 출력할지 지정합니다. 이 변수는 공백이나 쉼표로 구분된 토큰의 목록으로 이루어집니다.

    다음 옵션은 이 기능을 활성화할 시점을 제어합니다(기본값은 *never*).

    `always`

    :   항상 열로 표시합니다.

    `never`

    :   열로 표시하지 않습니다.

    `auto`

    :   출력이 터미널로 나가면 열로 표시합니다.

    다음 옵션은 레이아웃을 제어합니다(기본값은 *column*). 이 중 하나를 설정하면 *always*, *never*, *auto* 가 지정되지 않은 경우 *always* 를 뜻합니다.

    `column`

    :   행보다 열을 먼저 채웁니다.

    `row`

    :   열보다 행을 먼저 채웁니다.

    `plain`

    :   한 열로 표시합니다.

    마지막으로, 다음 옵션은 레이아웃 옵션과 함께 사용할 수 있습니다(기본값은 *nodense*).

    `dense`

    :   공간을 더 활용하도록 크기가 다른 열을 만듭니다.

    `nodense`

    :   크기가 같은 열을 만듭니다.

column.branch

:   `git branch`에서 브랜치 목록을 열로 출력할지 지정합니다. 자세한 내용은 `column.ui`를 참고하세요.

column.clean

:   항상 파일과 디렉터리를 열로 표시하는 `git clean -i`에서 항목을 나열할 때의 레이아웃을 지정합니다. 자세한 내용은 `column.ui`를 참고하세요.

column.status

:   `git status`에서 추적되지 않는 파일을 열로 출력할지 지정합니다. 자세한 내용은 `column.ui`를 참고하세요.

column.tag

:   `git tag`에서 태그 목록을 열로 출력할지 지정합니다. 자세한 내용은 `column.ui`를 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
