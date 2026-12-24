<!-- 원문: https://git-scm.com/docs/git-url-parse | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-url-parse(1)

## 이름

git-url-parse - git URL 구성 요소를 파싱하고 추출하기

## 개요

```text
git url-parse [-c <component>] [--] <url>…
```

## 설명

Git은 URL을 지정하는 많은 방법을 지원하며, 그중 일부는 비표준입니다. 예를 들어 git은 scp 스타일의 [user@]host:[path] 형식을 지원합니다. 이 명령은 모든 git URL의 구성 요소를 파싱하고 추출할 수 있게 하여 git URL과의 상호 운용성을 쉽게 합니다.

스킴이 git이 페치나 푸시에 지원하는 것이 아니더라도, 구문상 유효한 URL은 모두 파싱됩니다.

## 옵션

`-c <component>`
`--component <component>`

:   주어진 Git URL에서 `<component>` 구성 요소를 추출합니다. `<component>`는 `scheme`, `user`, `password`, `host`, `port`, `path` 중 하나일 수 있습니다.

## 출력

`--component`를 지정하면, 각 URL의 요청된 구성 요소가 URL이 주어진 순서대로 한 줄에 하나씩 출력됩니다. URL에 해당 구성 요소가 없으면(예: 포트를 지정하지 않은 URL의 포트) 그 자리에 빈 줄이 출력됩니다.

`--component`를 지정하지 않으면 아무것도 출력되지 않습니다. 모든 URL이 성공적으로 파싱되면 종료 상태는 0이고 그렇지 않으면 0이 아니므로, 이 명령을 순수하게 유효성 검사기로 사용할 수 있습니다.

## 예제

- 호스트 이름을 출력합니다.

    ```text
    $ git url-parse --component host https://example.com/user/repo
    example.com
    ```

- 경로를 출력합니다.

    ```text
    $ git url-parse --component path https://example.com/user/repo
    /user/repo
    $ git url-parse --component path example.com:~user/repo
    ~user/repo
    $ git url-parse --component path example.com:user/repo
    /user/repo
    ```

- 아무것도 출력하지 않고 URL의 유효성을 검사합니다.

    ```text
    $ git url-parse https://example.com/user/repo example.com:~user/repo
    ```

## 함께 보기

[git-clone(1)](git-clone.md), [git-fetch(1)](git-fetch.md), [git-config(1)](git-config.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
