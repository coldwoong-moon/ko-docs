<!-- 원문: https://git-scm.com/docs/git-format-rev | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-format-rev(1)

## 이름

git-format-rev - 실험적: 필요에 따라 리비전을 보기 좋게 형식화하기

## 개요

```text
(EXPERIMENTAL!) git format-rev --stdin-mode=<mode> --format=<pretty> [--[no-]notes=<ref>] [-z] [--[no-]null-output] [--[no-]null-input]
```

## 설명

표준 입력에서 받은 리비전을 보기 좋게 형식화합니다.

이 명령은 실험적입니다. 동작이 변경될 수 있습니다.

## 옵션

`--stdin-mode=<mode>`

:   표준 입력 데이터를 해석하는 방법입니다.

    `revs`

    :   각 줄 또는 레코드([입력 및 출력 형식](#io) 절 참고)를 커밋으로 해석합니다. 모든 종류의 리비전 표현식을 사용할 수 있습니다([gitrevisions(7)](gitrevisions.md) 참고). 주석 태그는 벗겨집니다(peeled, [gitglossary(7)](gitglossary.md) 참고).

        `rev` 인수도 허용됩니다.

    `text`

    :   자유 형식 텍스트에서 발견된 모든 커밋 객체 이름을 형식화합니다. 이는 전체 객체 이름이어야 합니다. 즉, 축약된 16진수 객체 이름은 해석되지 않습니다.

        객체 이름으로 구문 분석되지만 커밋 객체 이름이 아닌 것으로 밝혀진 것은 모두 그대로 둡니다(그대로 출력됩니다).

`--format=<pretty>`

:   보기 좋은 형식(pretty format) 문자열입니다.

`--notes=<ref>`
`--no-notes`

:   사용자 지정 노트 참조입니다. 노트는 `%N` 원자를 사용할 때 표시됩니다. [git-notes(1)](git-notes.md)를 참고하세요.

`-z`
`--null`

:   입력과 출력을 모두 줄바꿈 대신 *NUL* 문자로 종료합니다. 이 옵션은 부정할 수 없습니다.

    이 옵션은 입력과 출력 모두 줄바꿈을 포함할 수 있거나 이 명령의 입력도 *NUL* 문자 종료를 사용하는 경우에 유용합니다. 아래 [입력 및 출력 형식](#io) 절을 참고하세요.

    `--stdin-mode=text` 모드에서는 예를 들어 `git last-modified -z` 같은 입력을 처리해야 할 때 이 옵션이 쓸모 있을 수 있습니다. 아래 [예제](#examples) 절을 참고하세요.

`--null-output`
`--no-null-output`

:   출력을 줄바꿈 대신 *NUL* 문자로 종료합니다. 기본값은 `--no-null-output`입니다.

    이 옵션은 예를 들어 `%n`(줄바꿈) 원자를 사용하는 경우처럼 출력에 줄바꿈이 포함될 수 있을 때 유용합니다.

`--null-input`
`--no-null-input`

:   입력을 줄바꿈 대신 *NUL* 문자로 종료합니다. 기본값은 `--no-null-input`입니다.

    이 옵션은 입력 리비전 표현식에 줄바꿈이 포함될 수 있을 때 유용합니다.

## 입력 및 출력 형식 {#io}

이 명령은 기본적으로 입력과 출력의 종료에 모두 줄바꿈을 사용합니다. *NUL* 문자를 종료 문자로 사용하려면 `-z`, `--null-output`, `--null-input` 옵션을 참고하세요.

`--stdin-mode=revs` 모드는 형식화된 커밋 하나를 출력하고 그 뒤에 종료 문자를 붙입니다. 이를 *줄*이라고 부를 수도 있고, "줄"이 줄바꿈 종료를 지나치게 연상시킨다면 *레코드*라고 부를 수도 있습니다.

이는 종료 문자(줄바꿈 또는 *NUL*)가 *구분자*가 아니라 *종료자*로 동작한다는 의미입니다. 다시 말해, 마지막 줄이나 레코드도 종료 문자로 끝납니다.

`--stdin-mode=text` 모드는 각 객체 이름을 형식화된 커밋으로 대체합니다. 즉, "%s" 형식은 어떤 커밋 객체 이름을 종료 문자 없이 "`<subject>`"로 변환합니다. 다음과 같습니다.

```text
Did we not fix this in "<subject>"?
```

각 레코드가 즉시 플러시되므로 이 명령과 대화형으로 읽고 쓰는 것이 안전합니다.

## 예제

[git-last-modified(1)](git-last-modified.md) 명령은 각 파일이 마지막으로 수정된 커밋을 보여 줍니다.

```text
$ git last-modified -- README.md Makefile
7798034171030be0909c56377a4e0e10e6d2df93        Makefile
c50fbb2dd225e7e82abba4380423ae105089f4d7        README.md
```

결과를 이 명령에 파이프로 연결하여 객체 이름을 커밋 작성자로 대체할 수 있습니다.

```text
$ git last-modified -- README.md Makefile |
    git format-rev --stdin-mode=text --format=%an
Junio C Hamano  Makefile
Todd Zullinger  README.md
```

또 다른 예는 *커밋 메시지 안의 커밋을 형식화하는 것*입니다. 다음과 같은 커밋 메시지가 있다고 합시다.

```text
Fix off-by-one error

Fix off-by-one error introduced in
e83c5163316f89bfbde7d9ab23ca2e25604af290.

We thought we fixed this in 5569bf9bbedd63a00780fc5c110e0cfab3aa97b9 but
that only covered 1/3 of the faulty cases.
```

예를 들어 `commit-msg` 훅에서 커밋을 형식화하고 par(1)을 사용하여 텍스트의 줄을 다시 맞출 수 있습니다.

```text
$ git config set hook.reference-commits.event commit-msg
$ git config set hook.reference-commits.command reference-commits
$ cat $(which reference-commits)
#/bin/sh

msg="$1"
rewritten=$(mktemp)
git format-rev --stdin-mode=text --format=reference <"$msg" |
    par >"$rewritten"
mv "$rewritten" "$msg"
```

그러면 다음과 같은 결과가 생성됩니다.

```text
Fix off-by-one error

Fix off-by-one error introduced in e83c5163316 (Implement better memory
allocator, 2005-04-07).

We thought we fixed this in 5569bf9bbed (Fix memory allocator,
2005-06-22) but that only covered 1/3 of the faulty cases.
```

## 논의

이 명령을 사용하면 명령을 한 번 호출하여 임의 개수의 리비전을 임의의 순서로 형식화할 수 있습니다. 위의 [예제](#examples) 절에 있는 [git-last-modified(1)](git-last-modified.md) 사례를 생각해 봅시다.

1. 파일이 수백 개일 수 있습니다.
2. 커밋이 반복될 수 있습니다. 즉, 둘 이상의 파일이 같은 커밋에서 마지막으로 수정되었을 수 있습니다.

커밋을 보기 좋게 형식화하는 널리 사용되는 두 명령은 [git-log(1)](git-log.md)와 [git-show(1)](git-show.md)입니다. 이 명령들은 위의 사용 사례에 잘 맞지 않는 것으로 드러났습니다.

- 첫 번째 열을 따로 변환한 다음 작성자를 파일 이름에 연결해야 하므로 [git-last-modified(1)](git-last-modified.md)의 출력을 단계별로 처리해야 합니다. 그러나 이는 극복할 수 있습니다.
- 각 커밋을 `git show`나 `git log --no-walk -1`에 넘길 수 있습니다. 그러나 이는 줄마다 프로세스를 생성해야 한다는 의미입니다.
- 줄마다 하나가 아니라 프로세스 하나만 사용하고 싶다고 합시다. 그래서 모든 커밋을 명령에 넘기려고 합니다. 이제 출력을 얻기 전에 모든 커밋을 명령에 넘겨야 한다는 문제에 직면합니다(`--stdin` 모드도 마찬가지입니다). 다시 말해, 각 줄을 순회하면서 커밋의 작성자를 얻고 작성자와 파일 이름을 출력할 수 없습니다. 모든 커밋을 넘기고, 모든 출력을 돌려받은 다음, 출력을 파일 이름과 맞추어야 합니다.
- 그러나 다음 문제는 명령이 입력의 중복을 제거하여 한 커밋을 단 한 번만 출력한다는 것입니다. 원래 입력에서 커밋이 반복되었을 수 있으므로 출력 순서를 입력 순서와 맞출 수 없습니다.

요컨대 줄마다 프로세스 하나를 사용한다면 이 두 명령을 사용하는 것은 간단합니다. 프로세스 하나만 사용하고 싶다면 훨씬 더 많은 작업이 필요하지만 여전히 가능합니다. 반면 이 명령을 사용하면 셸 파이프라인 하나를 더하는 것만으로 이 문제가 해결됩니다.

## 함께 보기

[git-name-rev(1)](git-name-rev.md), [git-log(1)](git-log.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
