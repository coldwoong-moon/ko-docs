<!-- 원문: https://docs.docker.com/sandboxes/kits/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 키트

샌드박스에 Codex를 선택하면 Docker는 Codex 키트를 사용해 에이전트를 설정하고 시작합니다. 작업을 시작하기 전에 보통 다른 도구를 설치하거나 프로젝트 지침을 복사해 넣는다면, 이것들도 키트에 넣어 여러 샌드박스에서 재사용할 수 있습니다.

이 문서에서는 현재 키트 형식인 v3를 다룹니다. v1 및 v2 형식은 사용 중단되었으며 더 이상 유지 관리되지 않습니다. v2 키트가 있다면 [키트를 v2에서 v3로 마이그레이션하기](migrate.md)를 참고하세요.

## 워크로드와 믹스인

Codex 키트는 *워크로드 키트(workload kit)*입니다. 샌드박스는 워크로드 하나를 실행하며, 워크로드는 기본 파일 시스템과 에이전트나 셸을 시작하는 명령을 제공합니다.

Codex로 브라우저 테스트를 실행하려면 Playwright *믹스인(mixin)*을 추가할 수 있습니다. 이 믹스인은 Codex와 함께 브라우저와 테스트 도구를 설치합니다. 여러 믹스인을 같은 워크로드와 결합할 수 있습니다.

[빠른 시작](../get-started.md)에서는 Docker AI Models용 믹스인을 사용합니다. `sbx run --kit docker/inference codex`에서 `codex`는 에이전트를 시작하고 `docker/inference`는 모델 제공업체를 구성합니다.

## 키트로 할 수 있는 일

자신의 에이전트를 키트로 패키징하거나 기존 에이전트의 환경을 사용자 지정할 수 있습니다. 키트는 언어 런타임을 설치하거나, 개발 서버를 시작하거나, 프로젝트의 린터 설정과 에이전트 지침 같은 파일을 포함할 수 있습니다.

패키지 관리자가 비공개 레지스트리에 접근해야 한다면 키트에 레지스트리 호스트와 사용할 자격 증명을 선언할 수 있습니다. 사용자는 [자격 증명을 서비스 시크릿으로](../credentials/index.md#service-secrets) 제공하고, 샌드박스의 [네트워크 정책](../network-access.md)이 연결을 허용할지 결정합니다. 게시된 키트는 이러한 선언을 소프트웨어와 함께 컨테이너 이미지로 패키징합니다.

## 키트 세트

Codex와 Playwright 설정을 공유하려면 두 키트를 *키트 세트(kit set)*로 게시할 수 있습니다. 그러면 팀원이 이름으로 세트를 선택할 수 있습니다. 세트는 결합할 버전을 지정하며 설정 명령, 에이전트 지침, 네트워크 규칙을 포함할 수 있습니다.

워크로드가 포함된 세트는 샌드박스를 시작할 수 있습니다. 믹스인으로만 이루어진 세트는 워크로드에 기능을 추가합니다. 웹 콘솔에서는 게시된 워크로드나 워크로드 세트를 하나만 선택합니다. 추가 도구가 있는 에이전트를 콘솔을 통해 공유하려면 게시하기 전에 [키트 세트를 구성](author/kit-sets.md)하세요.

[환경 파일](../../sandboxes-cli/configuration/environment-files.md)로 작업 공간 경로, 리소스, 수명 주기 명령과 함께 키트나 세트를 선택할 수 있습니다.

일부 키트는 다른 키트가 제공하는 도구에 의존합니다. 필요한 각 도구를 제공하는 키트를 포함하세요. 자세한 내용은 [키트가 서로 맞물리는 방식](author/index.md#how-kits-fit-together)을 참고하세요.

## 버전 호환성

CLI로 v3 키트를 실행하려면 `sbx` v0.45 이상을 사용하세요. `claude`와 `codex` 같은 기본 제공 이름은 v3 워크로드를 선택하며 v3 믹스인만 받습니다. v1 또는 v2 키트는 v3 키트와 결합할 수 없습니다.

키트의 기능에 따라 더 최신 릴리스나 로컬 샌드박스가 필요할 수 있습니다. 자세한 내용은 [키트 기능 지원](https://docs.docker.com/sandboxes/kits/author/capabilities/)을 참고하세요.

## 다음 단계 선택하기

- 기본 제공 이름이나 키트 참조를 사용해 [CLI로 키트를 실행](../../sandboxes-cli/use-kits.md)합니다.
- 카탈로그나 공개 워크로드 참조에서 [웹 콘솔로 키트를 시작](../../sandboxes-web/kits.md)합니다.
- [Docker Hub의 검증된 게시자 키트](https://hub.docker.com/search?type=sbx_kit&badges=verified_publisher)를 둘러봅니다.
- [키트를 작성](author/index.md)해 에이전트 환경을 구축하거나, 도구를 패키징하거나, 키트를 세트로 결합해 팀과 공유합니다.
- 키트 사양, 빌드 프런트엔드, 예제는 [sandbox-kit-spec 저장소](https://github.com/docker/sandbox-kit-spec)를 살펴봅니다.

샌드박스 안에서 구성한 환경을 저장하려면 [샌드박스를 템플릿으로 저장하기](../../sandboxes-cli/usage.md#saving-a-sandbox-as-a-template)를 참고하세요.
