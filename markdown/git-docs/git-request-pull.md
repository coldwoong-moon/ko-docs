<!-- 원문: https://git-scm.com/docs/git-request-pull | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-request-pull(1)

## 이름

git-request-pull - 보류 중인 변경 사항의 요약 생성하기

## 개요

```text
git request-pull [-p] <start> <URL> [<end>]
```

## 설명

업스트림 프로젝트에 변경 사항을 자신들의 트리로 풀하도록 요청하는 글을 생성합니다. 표준 출력으로 출력되는 이 요청은 브랜치 설명으로 시작하여, 변경 사항을 요약하고, 어디에서 풀할 수 있는지를 알려 줍니다.

업스트림 프로젝트는 `<start>`로 지정한 커밋을 갖고 있을 것으로 예상되며, 출력은 `<URL>`로 지정한 저장소를 방문하여 그 커밋 이후부터 `<end>`로 지정한 커밋까지 만든 변경 사항을 통합하도록 요청합니다.

## 옵션

`-p`

:   출력에 패치 텍스트를 포함합니다.

`<start>`

:   시작할 커밋입니다. 업스트림 이력에 이미 있는 커밋을 지정합니다.

`<URL>`

:   풀할 저장소의 URL입니다.

`<end>`

:   끝낼 커밋입니다(기본값은 `HEAD`). 풀하도록 요청하는 이력의 끝에 있는 커밋을 지정합니다.

    `<URL>`로 지정한 저장소에서 로컬에 있는 참조와 다른 참조의 끝에 해당 커밋이 있는 경우, `<local>:<remote>` 문법을 사용하여 로컬 이름, 콜론 `:`, 원격 이름을 지정할 수 있습니다.

## 예제

`v1.0` 릴리스를 기반으로 `master` 브랜치에 작업을 쌓았고, 이를 프로젝트에 통합하고 싶다고 가정해 보겠습니다. 먼저 다른 사람들이 볼 수 있도록 그 변경 사항을 공개 저장소로 푸시합니다.

```text
git push https://git.ko.xz/project master
```

그런 다음 다음 명령을 실행합니다.

```text
git request-pull v1.0 https://git.ko.xz/project master
```

그러면 `v1.0` 릴리스와 `master` 사이의 변경 사항을 요약하고, 공개 저장소에서 이를 풀하도록 업스트림에 요청하는 글이 만들어집니다.

변경 사항을 로컬에 있는 브랜치와 이름이 다른 브랜치로 푸시했다면, 예를 들어 다음과 같은 경우

```text
git push https://git.ko.xz/project master:for-linus
```

다음과 같이 풀하도록 요청할 수 있습니다.

```text
git request-pull v1.0 https://git.ko.xz/project master:for-linus
```

## GIT

[git(1)](git.md) 모음의 일부입니다.
