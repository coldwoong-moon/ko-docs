<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/process/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 및 게시 과정

이 문서는 확장을 만들 때 거쳐야 하는 단계에 맞춰 구성되어 있습니다.

Docker 확장을 만드는 과정은 크게 두 부분으로 나뉩니다.

1. 기초 빌드하기
2. 확장 게시하기

!!! note "Note"

    Docker 확장을 만드는 데 비용을 지불할 필요는 없습니다. [Docker Extension SDK](https://www.npmjs.com/package/@docker/extension-api-client)는 Apache 2.0 License로 라이선스가 부여되며 무료로 사용할 수 있습니다. 누구나 제약 없이 새 확장을 만들고 공유할 수 있습니다.

    각 확장의 라이선스를 어떻게 지정해야 하는지에 대한 제약도 없으며, 새 확장을 만들 때 직접 결정하면 됩니다.

## 1부: 기초 빌드하기

빌드 과정은 다음으로 구성됩니다.

- 최신 버전의 Docker Desktop 설치하기.
- 확장의 소스 코드와 확장에 필요한 전용 파일을 포함한 파일들로 디렉터리 설정하기.
- Docker Desktop에서 확장을 빌드, 게시, 실행하기 위한 `Dockerfile` 만들기.
- 이미지 파일 시스템의 루트에 필요한 메타데이터 파일 구성하기.
- 확장 빌드 및 설치하기.

더 많은 아이디어를 얻으려면 [samples 폴더](https://github.com/docker/extensions-sdk/tree/main/samples)의 다른 예제를 참고하세요.

!!! tip "Tip"

    확장을 만드는 동안 [디자인](design/design-guidelines.md) 및 [UI 스타일](design/index.md) 가이드라인을 따라 시각적 일관성을 유지하고 [AA 수준 접근성 표준](https://www.w3.org/WAI/WCAG2AA-Conformance)을 충족하세요.

## 2부: 확장 게시 및 배포하기

!!! important "Important"

    Docker가 Marketplace 보안을 검토하는 동안 Docker Extensions Marketplace에 대한 신규 제출이 일시 중단되었습니다. 기존 확장은 계속 업데이트할 수 있으며, 비공개 Marketplace 확장은 영향을 받지 않습니다. 추가 질문이 있으면 extensions@docker.com으로 문의하세요.

Docker Desktop은 게시된 확장을 Extensions Marketplace에 표시합니다. Extensions Marketplace는 개발자가 개발 경험을 개선할 확장을 발견하고, 자신의 확장을 업로드해 전 세계와 공유할 수 있는 선별된 공간입니다.

확장을 Marketplace에 게시하려면 [게시 문서](extensions/publish.md)를 읽어 보세요.

> 이미 확장을 만들었나요?
>
> [피드백 양식](https://survey.alchemer.com/s3/7184948/Publishers-Feedback-Form)으로 경험을 알려 주세요.

## 다음 단계

Docker 확장 만들기를 바로 시작하려면 [빠른 시작 가이드](quickstart.md)를 참고하세요.

또는 "1부: 빌드" 섹션부터 읽으면서 확장 제작 과정의 각 단계를 더 자세히 알아보세요.
