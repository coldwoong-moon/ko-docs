<!-- 원문: https://git-scm.com/docs/git-last-modified | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-last-modified(1)

## 이름

git-last-modified - 실험적: 파일이 마지막으로 수정된 시점 표시하기

## 개요

```text
git last-modified [--recursive] [--show-trees] [--max-depth=<depth>] [-z]
		  [<revision-range>] [[--] <pathspec>…]
```

## 설명

관련된 각 파일과 하위 디렉터리를 마지막으로 수정한 커밋을 표시합니다. 경로의 이름을 바꾸거나 모드를 변경하는 커밋도 고려합니다.

이 명령은 실험적입니다. 동작이 변경될 수 있습니다.

## 옵션

`-r`
`--recursive`

:   모든 하위 트리를 재귀적으로 순회합니다. 기본적으로 이 명령은 `<pathspec>`과 일치하는 트리 항목만 표시합니다. 이 옵션을 사용하면 하위 트리로 내려가 그 안의 모든 항목을 표시합니다. `--max-depth=-1`과 동등합니다.

`-t`
`--show-trees`

:   트리 항목을 재귀적으로 순회할 때도 트리 항목을 표시합니다.

`--max-depth=<depth>`

:   명령줄에 주어진 각 pathspec에 대해 하위 트리로 최대 `<depth>` 수준까지 순회합니다. 음수 값은 제한 없음을 의미합니다. 기본값은 0이며, 하위 트리로 내려가지 않고 pathspec과 일치하는 모든 경로를 표시합니다.

`-z`

:   각 줄을 줄바꿈 대신 *NUL* 문자로 종료합니다.

`<revision-range>`

:   지정한 리비전 범위의 커밋만 순회합니다. `<revision-range>`를 지정하지 않으면 기본값은 `HEAD`(즉, 현재 커밋에 이르는 전체 이력)입니다. `<revision-range>`를 표기하는 방법의 전체 목록은 [gitrevisions(7)](gitrevisions.md)의 *범위 지정하기* 절을 참고하세요.

`[--] <pathspec>...`

:   `<pathspec>`과 일치하는 각 경로를 마지막으로 수정한 커밋을 표시합니다. `<pathspec>`이 주어지지 않으면 모든 파일과 하위 디렉터리가 포함됩니다. pathspec 구문에 관한 자세한 내용은 [gitglossary(7)](gitglossary.md)를 참고하세요.

## 출력

출력의 형식은 다음과 같습니다.

```text
 <oid> TAB <path> LF
```

경로에 특수 문자가 있으면 경로는 C 스타일로 따옴표 처리됩니다. 따옴표 처리를 피하려면 `-z` 옵션을 전달하여 각 줄을 NUL로 종료합니다.

```text
 <oid> TAB <path> NUL
```

## 함께 보기

[git-blame(1)](git-blame.md), [git-log(1)](git-log.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
