<!-- 원문: https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로

트리거, 구문, 고급 기능을 포함해 GitHub Actions 워크플로를 개괄적으로 살펴봅니다.

## 워크플로 소개

**워크플로**는 하나 이상의 작업을 실행하는, 구성 가능한 자동화된 프로세스입니다. 워크플로는 리포지토리에 체크인된 YAML 파일로 정의하며, 리포지토리의 이벤트로 트리거되면 실행됩니다. 수동으로 또는 정해진 일정에 따라 트리거할 수도 있습니다.

워크플로는 리포지토리의 `.github/workflows` 디렉터리에 정의합니다. 리포지토리에는 워크플로를 여러 개 둘 수 있으며, 각 워크플로는 다음과 같이 서로 다른 작업을 수행할 수 있습니다.

- 풀 리퀘스트 빌드와 테스트
- 릴리스가 만들어질 때마다 애플리케이션 배포
- 새 이슈가 열릴 때마다 레이블 추가

## 워크플로 기본

워크플로에는 다음과 같은 기본 구성 요소가 있어야 합니다.

1. 워크플로를 트리거할 하나 이상의 *이벤트*.
1. 각각 *러너* 머신에서 실행되며 하나 이상의 *단계*를 차례로 실행하는 하나 이상의 *작업*.
1. 각 단계는 직접 정의한 스크립트를 실행하거나, 워크플로를 단순하게 만들어 주는 재사용 가능한 확장인 액션을 실행할 수 있습니다.

이러한 기본 구성 요소에 대한 자세한 내용은 [GitHub Actions 이해하기](../../get-started/understand-github-actions.md#the-components-of-github-actions)를 참고하세요.

![이벤트가 Runner 1을 트리거해 Job 1을 실행하고, 이어서 Runner 2를 트리거해 Job 2를 실행하는 다이어그램. 각 작업은 여러 단계로 나뉘어 있습니다.](../../../../github-actions/img/help/actions/overview-actions-simple.png.webp)

## 워크플로 트리거

워크플로 트리거는 워크플로를 실행하게 하는 이벤트입니다. 이러한 이벤트는 다음과 같습니다.

- 워크플로의 리포지토리에서 발생하는 이벤트
- GitHub 외부에서 발생해 GitHub의 `repository_dispatch` 이벤트를 트리거하는 이벤트
- 예약된 시각
- 수동

예를 들어 리포지토리의 기본 브랜치에 푸시할 때, 릴리스를 만들 때, 이슈가 열릴 때 워크플로가 실행되도록 구성할 수 있습니다.

워크플로 트리거는 `on` 키로 정의합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md#on)을 참고하세요.

워크플로 실행은 다음 단계를 거쳐 트리거됩니다.

1. 리포지토리에서 이벤트가 발생합니다. 이벤트에는 연관된 커밋 SHA와 Git 참조(ref)가 있습니다.
1. GitHub는 이벤트와 연관된 커밋 SHA 또는 Git 참조에 있는 워크플로 파일을 찾기 위해 리포지토리 루트의 `.github/workflows` 디렉터리를 검색합니다.
1. 트리거한 이벤트와 일치하는 `on:` 값이 있는 모든 워크플로의 실행이 트리거됩니다. 일부 이벤트는 실행하려면 워크플로 파일이 리포지토리의 기본 브랜치에도 있어야 합니다.

각 워크플로 실행은 이벤트와 연관된 커밋 SHA 또는 Git 참조에 있는 버전의 워크플로를 사용합니다. 워크플로가 실행되면 GitHub는 러너 환경에 `GITHUB_SHA`(커밋 SHA)와 `GITHUB_REF`(Git 참조) 환경 변수를 설정합니다. 자세한 내용은 [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)를 참고하세요.

자세한 내용은 [워크플로 트리거하기](../../how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow.md)를 참고하세요.

## 다음 단계

첫 번째 워크플로를 만들려면 [예제 워크플로 만들기](../../tutorials/create-an-example-workflow.md)를 참고하세요.
