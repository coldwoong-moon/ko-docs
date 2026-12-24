<!-- 원문: https://docs.docker.com/dhi/tools/hub/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hub 사용하기

Docker Hub의 [Docker Hardened Images 카탈로그](https://hub.docker.com/hardened-images/catalog)는 DHI 저장소와 메타데이터를 둘러보고, 검색하고, 검사하는 기본 웹 인터페이스입니다.

## 카탈로그 페이지

카탈로그에는 사용할 수 있는 모든 DHI 저장소가 나열됩니다. 검색창에서 이름으로 저장소를 찾고, 다음 필터로 목록을 좁힐 수 있습니다.

- Categories
- Compliance: FIPS 또는 STIG.
- Types: Image 또는 Helm chart.
- OS: Alpine 또는 Debian.
- Versions: Extended Lifecycle Support.

**Sort by**를 사용하면 결과를 인기순, 최근 업데이트순, 최근 추가순, 알파벳순으로 정렬할 수 있습니다.

## 저장소 세부 정보 페이지

카탈로그에서 저장소를 선택하면 저장소 세부 정보 페이지에 다음이 표시됩니다.

- Overview: 이미지에 대한 간단한 설명.
- Guides: 이미지를 사용하고 기존 애플리케이션을 마이그레이션하는 방법에 대한 여러 가이드.
- Images: 이 탭을 선택하면 [이미지 변형을 볼 수 있습니다](#images-page). Helm 차트 저장소에는 대신 Tags 탭이 있습니다.
- Use this image: 이 버튼을 선택하면 이미지를 풀하고 사용하는 방법을 볼 수 있습니다. 또는 **Mirror repository**를 선택해 조직으로 미러링할 수 있습니다. Helm 차트 저장소에서는 버튼이 **Use this chart**로 표시됩니다.

## Images 페이지

저장소 세부 정보 페이지에서 **Images**를 선택하면 해당 저장소에서 사용할 수 있는 모든 이미지 변형을 볼 수 있습니다. 표에는 다음이 포함됩니다.

- Image version: 기본 배포판이 포함된 이미지 이름(예: `debian 13`)과 연결된 태그.
- Type: 변형의 지원 수명 주기 상태.
- Compliance: 해당하는 규정 준수 지정. 예를 들면 `CIS`, `FIPS`, `STIG (100%)`.
- Package manager: 패키지 관리자를 사용할 수 있는지 여부. 체크 표시는 패키지 관리자(예: `apt` 또는 `apk`)가 있음을, 대시는 없음을 나타냅니다.
- Shell: 셸을 사용할 수 있는지 여부. 체크 표시는 셸(예: `bash` 또는 `busybox`)이 있음을, 대시는 없음을 나타냅니다.
- User: 컨테이너를 실행하는 사용자. 예를 들면 `root` 또는 `nonroot (65532)`.
- Last pushed: 이미지 변형이 마지막으로 업데이트된 시점.
- Vulnerabilities: 심각도별 취약점 수.

## 이미지 변형 세부 정보 페이지

Images 표에서 이미지 버전을 선택하면 해당 변형에 대한 자세한 정보를 볼 수 있습니다.

- Packages: 이미지 변형에 포함된 모든 패키지의 목록. 각 패키지의 이름, 버전, 배포판, 라이선스 정보가 함께 표시됩니다.
- Specifications:

    - 소스 및 빌드 정보: 이미지를 빌드하는 데 사용한 Dockerfile과 Git 커밋.
    - 빌드 매개변수, 엔트리포인트, CMD, 사용자, 작업 디렉터리, 환경 변수, 레이블, 플랫폼.

- Vulnerabilities: 이미지 변형의 알려진 CVE 목록. CVE ID, 심각도, 영향받는 패키지, 수정 버전, 마지막 탐지 날짜, 상태, 억제된 CVE가 포함됩니다.
- Attestations: 이미지의 빌드 과정, 내용물, 보안 태세를 다루는 서명된 보안 증명. 전체 목록은 [증명](../explore/security-concepts/attestations.md)을 참고하세요.

## Manage 페이지

Manage 페이지(**My Hub** > **Hardened Images** > **Manage**)는 조직의 미러링된 DHI 저장소를 관리하는 중심 공간입니다. 탭이 두 개 있습니다.

- Mirrored Images: 현재 조직으로 미러링된 모든 이미지 저장소를 원본 DHI 저장소, 대상 저장소 이름, 미러링 상태와 함께 나열합니다. 여기에서 미러링을 중지하거나 저장소 설정을 열 수 있습니다.
- Mirrored Helm charts: Helm 차트 저장소에 대한 같은 화면입니다.

미러링된 저장소를 선택하면 설정이 열리며, 여기에서 Extended Lifecycle Support(ELS)를 활성화하거나 비활성화하고 사용자 지정을 이용할 수 있습니다.

단계별 안내는 [Docker Hardened Image 저장소 미러링하기](../how-to/mirror.md)를 참고하세요.

## 사용자 지정

사용자 지정은 **My Hub** > **Hardened Images** > **Manage** > **Mirrored Images**에서 이용할 수 있습니다. 미러링된 저장소 옆의 메뉴 아이콘을 선택한 다음 **Customize**를 선택합니다. 각 사용자 지정은 다시 빌드할 때 기본 DHI 위에 추가할 패키지, OCI 아티팩트, 환경 변수, 레이블을 정의합니다.

사용자 지정 화면에는 각 사용자 지정의 이름, 상태, 마지막 빌드 시각이 표시됩니다. 사용자 지정을 선택하면 구성이 열리며, 여기에서 정의를 편집하거나, 다시 빌드를 시작하거나, 삭제할 수 있습니다.

단계별 안내는 [Docker Hardened Image 사용자 지정하기](../how-to/customize.md)를 참고하세요.
