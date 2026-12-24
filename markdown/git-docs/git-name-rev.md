<!-- 원문: https://git-scm.com/docs/git-name-rev | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-name-rev(1)

## 이름

git-name-rev - 주어진 리비전의 심볼릭 이름 찾기

## 개요

```text
git name-rev [--tags] [--refs=<pattern>]
               ( --all | --annotate-stdin | <commit-ish>… )
```

## 설명

*git rev-parse*가 파싱할 수 있는 임의의 형식으로 주어진 리비전에 대해 사람이 이해하기 좋은 심볼릭 이름을 찾습니다.

## 옵션

`--tags`

:   커밋에 이름을 붙일 때 브랜치 이름을 사용하지 않고 태그만 사용합니다.

`--refs=<pattern>`

:   이름이 지정한 셸 패턴과 일치하는 참조만 사용합니다. 패턴은 브랜치 이름, 태그 이름, 완전히 한정된 참조 이름일 수 있습니다. 여러 번 지정하면 지정한 셸 패턴 중 하나라도 이름과 일치하는 참조를 사용합니다. 앞서 지정한 참조 패턴을 지우려면 `--no-refs`를 사용합니다.

`--exclude=<pattern>`

:   이름이 지정한 셸 패턴과 일치하는 참조를 사용하지 않습니다. 패턴은 브랜치 이름, 태그 이름, 완전히 한정된 참조 이름 중 하나일 수 있습니다. 여러 번 지정하면 지정한 패턴 중 하나라도 일치하는 참조가 제외됩니다. --refs와 함께 사용하면 하나 이상의 --refs 패턴과 일치하고 어떤 --exclude 패턴과도 일치하지 않는 참조만 일치하는 것으로 사용합니다. 제외 패턴 목록을 지우려면 `--no-exclude`를 사용합니다.

`--all`

:   모든 참조에서 도달 가능한 모든 커밋을 나열합니다.

`--annotate-stdin`

:   표준 입력을 변환하여 전체 길이의 모든 객체 ID 16진수 문자열($hex라고 하면)을 "$hex ($rev_name)"으로 대체합니다. --name-only와 함께 사용하면 $hex를 완전히 생략하고 "$rev_name"으로 대체합니다. 이 옵션은 이전 버전의 Git에서 `--stdin`이라고 불렸습니다.

    예를 들면 다음과 같습니다.

    ```text
    $ cat sample.txt

    An abbreviated revision 2ae0a9cb82 will not be substituted.
    The full name after substitution is 2ae0a9cb8298185a94e5998086f380a355dd8907,
    while its tree object is 70d105cc79e63b81cfdcb08a15297c23e60b07ad

    $ git name-rev --annotate-stdin <sample.txt

    An abbreviated revision 2ae0a9cb82 will not be substituted.
    The full name after substitution is 2ae0a9cb8298185a94e5998086f380a355dd8907 (master),
    while its tree object is 70d105cc79e63b81cfdcb08a15297c23e60b07ad

    $ git name-rev --name-only --annotate-stdin <sample.txt

    An abbreviated revision 2ae0a9cb82 will not be substituted.
    The full name after substitution is master,
    while its tree object is 70d105cc79e63b81cfdcb08a15297c23e60b07ad
    ```

`--name-only`

:   객체 ID와 이름을 모두 출력하는 대신 이름만 출력합니다. --tags와 함께 지정하면 일반적인 태그 접두사 "tags/"도 이름에서 생략되어 `git-describe`의 출력과 더 비슷해집니다.

`--no-undefined`

:   참조가 정의되지 않은 경우 `undefined`를 출력하는 대신 0이 아닌 오류 코드로 종료합니다.

`--always`

:   대안으로 고유하게 축약된 커밋 객체를 표시합니다.

## 예제

커밋이 주어졌을 때 로컬 참조를 기준으로 그 커밋이 어디에 있는지 알아냅니다. 누군가 환상적인 커밋 33db5f4d9027a10e477ccf054b2c1ab94f74c85a에 대해 알려 주었다고 가정해 보겠습니다. 당연히 그 커밋을 살펴보겠지만, 그것으로는 무슨 일이 있었는지만 알 수 있고 맥락은 알 수 없습니다.

이때 *git name-rev*를 사용합니다.

```text
% git name-rev 33db5f4d9027a10e477ccf054b2c1ab94f74c85a
33db5f4d9027a10e477ccf054b2c1ab94f74c85a tags/v0.99~940
```

이제 그 커밋이 v0.99보다 940개 리비전 앞서 있었다는 것을 알게 되었습니다.

또 하나 유용하게 할 수 있는 일은 다음과 같습니다.

```text
% git log | git name-rev --annotate-stdin
```

## GIT

[git(1)](git.md) 모음의 일부입니다.
