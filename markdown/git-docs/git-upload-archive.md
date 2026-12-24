<!-- 원문: https://git-scm.com/docs/git-upload-archive | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-upload-archive(1)

## 이름

git-upload-archive - 아카이브를 git-archive로 돌려보내기

## 개요

```text
git upload-archive <repository>
```

## 설명

*git archive --remote*가 호출하며, 생성된 아카이브를 Git 프로토콜을 통해 상대편으로 보냅니다.

이 명령은 보통 최종 사용자가 직접 호출하지 않습니다. 프로토콜의 UI는 *git archive* 쪽에 있으며, 이 프로그램 쌍은 원격 저장소에서 아카이브를 가져오는 데 사용하기 위한 것입니다.

## 보안

이력에서 제거되었지만 아직 정리되지 않았을 수 있는 객체의 프라이버시를 보호하기 위해, `git-upload-archive`는 저장소의 참조에서 도달할 수 없는 커밋과 트리에 대한 아카이브 제공을 피합니다. 그러나 객체 도달 가능성을 계산하는 것은 계산 비용이 크기 때문에, `git-upload-archive`는 더 엄격하지만 확인하기 쉬운 규칙 집합을 구현합니다.

1. 클라이언트는 참조가 직접 가리키는 커밋이나 트리를 요청할 수 있습니다. 예: `git archive --remote=origin v1.0`.
2. 클라이언트는 `ref:path` 구문을 사용하여 커밋이나 트리 내의 하위 트리를 요청할 수 있습니다. 예: `git archive --remote=origin v1.0:Documentation`.
3. 클라이언트는 최종 결과가 도달 가능하더라도 다른 sha1 표현식을 사용할 수 *없습니다*. 예를 들어 결과가 참조에서 도달 가능하더라도 `master^`와 같은 상대 커밋이나 `abcd1234`와 같은 리터럴 sha1은 허용되지 않습니다.

규칙 3은 프라이버시와 전혀 관련이 없는 많은 경우도 허용하지 않습니다. 이러한 규칙은 향후 git 버전에서 변경될 수 있으며, `git archive --remote`로 접근하는 서버가 이러한 규칙을 정확히 따를 수도 있고 따르지 않을 수도 있습니다.

구성 옵션 `uploadArchive.allowUnreachable`이 true이면 이러한 규칙은 무시되고 클라이언트는 임의의 sha1 표현식을 사용할 수 있습니다. 이는 도달할 수 없는 객체의 프라이버시가 중요하지 않거나, 객체 데이터베이스가 이미 smart-http가 아닌 방식으로 공개적으로 접근 가능한 경우에 유용합니다.

## 옵션

`<repository>`

:   tar 아카이브를 가져올 저장소입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
