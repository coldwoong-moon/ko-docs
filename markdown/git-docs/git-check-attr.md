<!-- 원문: https://git-scm.com/docs/git-check-attr | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-check-attr(1)

## 이름

git-check-attr - gitattributes 정보 표시하기

## 개요

```text
git check-attr [--source <tree-ish>] [-a | --all | <attr>…] [--] <pathname>…
git check-attr --stdin [-z] [--source <tree-ish>] [-a | --all | <attr>…]
```

## 설명

이 명령은 모든 경로 이름에 대해, 각 어트리뷰트가 그 경로 이름의 gitattribute로 *unspecified*, *set*, *unset* 중 무엇인지 나열합니다.

## 옵션

`-a`
`--all`

:   지정된 경로와 연결된 모든 어트리뷰트를 나열합니다. 이 옵션을 사용하면 *unspecified* 어트리뷰트는 출력에 포함되지 않습니다.

`--cached`

:   작업 트리를 무시하고 인덱스에 있는 `.gitattributes`만 고려합니다.

`--stdin`

:   경로 이름을 명령줄 대신 표준 입력에서 한 줄에 하나씩 읽습니다.

`-z`

:   출력 형식을 기계가 파싱할 수 있도록 변경합니다. `--stdin`도 지정하면 입력 경로가 줄바꿈 문자 대신 NUL 문자로 구분됩니다.

`--source=<tree-ish>`

:   지정된 tree-ish에 대해 어트리뷰트를 확인합니다. 소스 트리는 그것과 연결된 커밋, 브랜치 또는 태그의 이름으로 지정하는 것이 일반적입니다.

`--`

:   앞에 있는 모든 인수를 어트리뷰트로, 뒤에 오는 모든 인수를 경로 이름으로 해석합니다.

`--stdin`, `--all`, `--` 중 아무것도 사용하지 않으면 첫 번째 인수는 어트리뷰트로, 나머지 인수는 경로 이름으로 처리됩니다.

## 출력

출력 형식은 다음과 같습니다: &lt;path&gt; COLON SP &lt;attribute&gt; COLON SP &lt;info&gt; LF

단, `-z`가 적용된 경우에는 NUL이 구분자로 사용됩니다: &lt;path&gt; NUL &lt;attribute&gt; NUL &lt;info&gt; NUL

&lt;path&gt;는 조회하는 파일의 경로, &lt;attribute&gt;는 조회하는 어트리뷰트이며, &lt;info&gt;는 다음 중 하나일 수 있습니다.

*unspecified*

:   해당 경로에 대해 어트리뷰트가 정의되어 있지 않은 경우입니다.

*unset*

:   어트리뷰트가 false로 정의된 경우입니다.

*set*

:   어트리뷰트가 true로 정의된 경우입니다.

`<value>`

:   어트리뷰트에 값이 할당된 경우입니다.

버퍼링은 [git(1)](git.md)의 `GIT_FLUSH` 옵션에 문서화된 대로 이루어집니다. 입력 버퍼를 지나치게 채우거나 빈 출력 버퍼에서 읽어서 발생하는 교착 상태를 피하는 것은 호출자의 책임입니다.

## 예제

예제에서는 다음 *.gitattributes* 파일을 사용합니다.

```text
*.java diff=java -crlf myAttr
NoMyAttr.java !myAttr
README caveat=unspecified
```

- 단일 어트리뷰트 나열하기:

    ```text
    $ git check-attr diff org/example/MyClass.java
    org/example/MyClass.java: diff: java
    ```

- 파일 하나에 대해 여러 어트리뷰트 나열하기:

    ```text
    $ git check-attr crlf diff myAttr -- org/example/MyClass.java
    org/example/MyClass.java: crlf: unset
    org/example/MyClass.java: diff: java
    org/example/MyClass.java: myAttr: set
    ```

- 파일 하나에 대해 모든 어트리뷰트 나열하기:

    ```text
    $ git check-attr --all -- org/example/MyClass.java
    org/example/MyClass.java: diff: java
    org/example/MyClass.java: myAttr: set
    ```

- 여러 파일에 대해 어트리뷰트 하나 나열하기:

    ```text
    $ git check-attr myAttr -- org/example/MyClass.java org/example/NoMyAttr.java
    org/example/MyClass.java: myAttr: set
    org/example/NoMyAttr.java: myAttr: unspecified
    ```

- 모든 값이 똑같이 명확한 것은 아닙니다:

    ```text
    $ git check-attr caveat README
    README: caveat: unspecified
    ```

## 함께 보기

[gitattributes(5)](gitattributes.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
