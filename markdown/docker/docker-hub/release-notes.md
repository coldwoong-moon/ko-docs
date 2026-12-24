<!-- 원문: https://docs.docker.com/docker-hub/release-notes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hub 릴리스 노트

여기에서는 각 Docker Hub 릴리스의 최신 변경 사항, 새 기능, 버그 수정, 알려진 문제를 알아볼 수 있습니다.

## 2026-12-18

### 새 기능

- Docker Hub가 서명, SBOM, 출처 증명처럼 이미지에 첨부된 [보안 메타데이터](image-library/security-metadata.md)를 표시합니다. 검색 결과와 태그 목록에서 표시기를 찾아보고, 태그의 **Security metadata** 탭에서 세부 정보를 확인하세요.

## 2026-08-20

### 새 기능

- 이제 [Docker Verified Publisher Program](repos/manage/trusted-content/dvp-program.md)을 셀프서비스로 이용할 수 있습니다. [DVP 신청 페이지](https://hub.docker.com/publisher-program/apply)에서 직접 신청하세요.

## 2026-06-29

### 새 기능

- Docker Hub가 Cloudsmith와 통합되어, Cloudsmith가 관리형 토큰으로 Docker Hub와 Docker Hardened Images(DHI) 업스트림의 인증을 처리할 수 있습니다. 따라서 설정할 때 자신의 자격 증명을 제공하지 않아도 됩니다. 자세한 내용은 Cloudsmith의 발표 [Cloudsmith 관리형 인증으로 Docker Hub와 DHI 업스트림 설정하기](https://cloudsmith.com/changelog/set-up-docker-hub-and-dhi-upstreams-with-cloudsmith-managed-authentication)를 참고하세요.

## 2026-05-20

### 인프라 업데이트

- Docker Hub가 이미지 푸시와 풀에 사용할 CDN으로 Amazon CloudFront를 추가하여 안정성을 개선했습니다. 네트워크 로그에 새 도메인 `production.cloudfront.docker.com`이 보일 수 있습니다. 이 도메인의 TLS 인증서는 Amazon Trust Services가 발급합니다.

    대부분의 사용자는 영향을 받지 않습니다. 환경에서 도메인 허용 목록을 사용하는 송신 방화벽, TLS 검사 프록시, 관리형 CA 신뢰 저장소를 사용한다면 조치가 필요할 수 있습니다. 업데이트된 도메인 요구 사항은 [Docker Desktop 허용 목록](../desktop/enterprise/allow-list.md)을 참고하세요. TLS 오류가 발생하면 신뢰 저장소에 [Amazon Trust Services 루트 CA](https://www.amazontrust.com/repository/)가 포함되어 있는지 확인하세요. 유료 구독자는 업데이트된 TLS 인증서 세부 정보가 필요하거나 문제가 계속되면 [Docker 지원팀에 문의](https://app.docker.com/support/contact/)할 수 있습니다.

## 2026-05-06

### 사용 중단 안내

- [Docker Hub Automated Builds](repos/manage/builds/index.md)는 사용 중단될 예정입니다. 기존 계정은 2027년 4월 1일까지 사용할 수 있습니다. GitHub Actions나 Bitbucket Pipelines로 마이그레이션하는 가이드는 [마이그레이션 옵션](repos/manage/builds/migrate.md)을 참고하세요.

## 2026-02-13

### 새 기능

- 이제 관리자가 [공개 저장소 비활성화](settings.md#disable-creation-of-public-repos) 설정으로 조직 네임스페이스 안에 공개 저장소를 만들지 못하게 할 수 있습니다.

## 2025-02-18

### 새 기능

- [이미지 관리](repos/manage/hub-images/manage.md)를 사용하여 이미지와 이미지 인덱스를 삭제할 수 있습니다.

## 2024-12-12

### 새 기능

- Docker Desktop에서 바로 Docker Hub의 AI Catalog를 사용할 수 있습니다.

## 2024-03-23

### 새 기능

- Docker Hub 저장소에 [카테고리](repos/manage/information.md#repository-categories) 태그를 지정할 수 있습니다.

## 2023-12-11

- Advanced Image Management 기능과 관련 API 엔드포인트가 종료되었습니다. [docker/roadmap#534](https://github.com/docker/roadmap/issues/534)를 참고하세요.

    다음 API 엔드포인트가 제거되었습니다.

    ```text
    /namespaces/{namespace}/repositories/{repository}/images
    /namespaces/{namespace}/repositories/{repository}/images/{digest}/tags
    /namespaces/{namespace}/repositories/{repository}/images-summary
    /namespaces/{namespace}/delete-images
    ```

## 2023-08-28

- SSO를 활성화한 조직은 [SCIM 역할 매핑](https://docs.docker.com/docker-hub/release-notes/scim/#set-up-role-mapping)으로 구성원을 역할, 조직, 팀에 할당할 수 있습니다.

## 2023-07-26

### 새 기능

- 조직은 구성원에게 [편집자 역할](../security/roles-and-permissions/index.md)을 할당하여 전체 관리 권한을 주지 않고도 추가 권한을 부여할 수 있습니다.

## 2023-05-09

### 새 기능

- 이제 Docker Business 구독자는 Docker Hub에서 [회사를 만들어](../accounts/company/new-company.md) 조직과 설정을 관리할 수 있습니다.

## 2023-03-07

### 새 기능

- 이제 SSO와 SCIM 프로비저닝용 [그룹 매핑](../security/provisioning/scim/group-mapping.md)으로 사용자 업데이트를 Docker 조직 및 팀과 자동으로 동기화할 수 있습니다.

## 2022-12-12

### 새 기능

- 새로운 도메인 감사 기능으로 조직의 구성원이 아닌 사용자가 도메인에 있는지 감사할 수 있습니다.

## 2022-09-26

### 새 기능

- 새로운 [자동 빌드 기능](repos/manage/builds/manage-builds.md#check-your-active-builds)을 사용하면 빌드가 완료될 때까지 기다리지 않고 진행 중인 로그를 30초마다 볼 수 있습니다.

## 2022-09-21

### 버그 수정과 개선

- 이제 Docker Hub에서 [registry.json](../desktop/enterprise/enforce-sign-in/index.md) 파일을 다운로드하거나 registry.json 파일을 만드는 명령을 복사하여 조직에 로그인을 강제할 수 있습니다.

## 2022-09-19

### 버그 수정과 개선

- 이제 자신이 소유한 조직에서 [구성원 CSV 파일을 내보낼](../accounts/organization/manage/members.md#export-members-csv-file) 수 있습니다.

## 2022-07-22

### 버그 수정과 개선

- 이제 이메일 주소가 담긴 CSV 파일로 구성원을 조직에 초대할 수 있습니다. CSV 파일은 이 용도로 직접 만든 파일이어도 되고 다른 사내 시스템에서 추출한 파일이어도 됩니다.

## 2022-07-19

### 버그 수정과 개선

- 이제 Entra ID(이전 이름 Azure AD) ID 공급자를 사용하는 Docker Business 구독 조직에서 SCIM을 사용할 수 있습니다.

## 2022-06-23

### 새 기능

- [SCIM](https://docs.docker.com/docker-hub/release-notes/scim/)을 사용하면 Okta ID 공급자(IdP)에서 사용자를 관리할 수 있습니다. 또한 Docker Business 구독에 속한 조직에서 SCIM을 활성화할 수 있습니다.

## 2022-05-24

### 새 기능

- 이제 모든 Docker Business 구독에서 [Registry Access Management](../desktop/enterprise/hardened-desktop/registry-access-management.md)를 사용할 수 있습니다. 활성화하면 사용자가 Docker Hub의 특정 레지스트리에 접근할 수 있습니다.

## 2022-05-03

### 새 기능

- 조직 소유자는 Docker ID나 이메일 주소로 조직에 [새 구성원을 초대](../accounts/organization/manage/members.md#invite-members)할 수 있습니다.

## 2021-11-15

### 새 기능

- 이제 신용카드로 Docker Business 구독을 구매하거나 이 구독으로 업그레이드할 수 있습니다. 자세한 내용은 [구독 업그레이드하기](../subscription-billing/plans/docker.md)를 참고하세요.

## 2021-08-31

### 새 기능

Docker는 개발자와 기업의 생산성과 협업을 높이고 보안을 강화하기 위해 제품 구독의 업데이트와 확장을 [발표했습니다](https://www.docker.com/blog/updating-product-subscriptions/). 이제 Docker 구독 등급에는 Personal, Pro, Team, Business가 있습니다.

업데이트된 [Docker 구독 서비스 계약](https://www.docker.com/legal/docker-subscription-service-agreement)에는 **Docker Desktop** 약관의 변경 사항이 포함되어 있습니다.

- Docker Desktop은 소규모 기업(직원 250명 미만이면서 연간 매출 1,000만 달러 미만), 개인 용도, 교육, 비상업적 오픈 소스 프로젝트에는 **계속 무료**입니다.
- 더 큰 기업에서 업무용으로 사용하려면 월 5달러부터 시작하는 유료 구독(**Pro, Team 또는 Business**)이 필요합니다.
- 이 약관의 시행일은 2021년 8월 31일입니다. Docker Desktop을 사용하기 위해 유료 구독이 필요한 사용자에게는 2022년 1월 31일까지 유예 기간이 있습니다.
- 이제 Docker Pro와 Docker Team 구독에는 Docker Desktop의 **상업적 사용이 포함**됩니다.
- 기존 Docker Free 구독의 이름이 **Docker Personal**로 바뀌었습니다.
- Docker Engine이나 다른 업스트림 **오픈 소스** Docker 또는 Moby 프로젝트에는 **변경 사항이 없습니다**.

    이 변경 사항이 자신에게 어떤 영향을 주는지 알아보려면 [FAQ](https://www.docker.com/pricing/faq)를 읽어 보세요. 자세한 내용은 [Docker 구독 개요](../subscription-billing/index.md)를 참고하세요.

## 2021-05-05

### 개선

이제 저장소의 콘텐츠를 관리할 때 태그가 최신인지에 따라 결과를 필터링하고 태그가 없는 이미지를 더 쉽게 찾을 수 있습니다.

Docker Hub API 문서는 [Docker Hub API 레퍼런스](https://docs.docker.com/reference/api/hub/latest/)를 참고하세요.

## 2021-04-13

### 개선

이제 **Billing Details** 페이지에 개인 계정과 함께 자신이 소유한 조직도 표시됩니다. 선택한 네임스페이스의 결제 세부 정보를 명확하게 확인할 수 있고, 개인 계정과 조직 계정을 전환하며 세부 정보를 보거나 업데이트할 수 있습니다.

## 2021-04-09

### 개선

이제 조직의 결제 관련 이메일을 받을 이메일 주소를 자유롭게 지정할 수 있습니다. 이메일 주소가 조직 소유자 계정과 연결되어 있지 않아도 됩니다. 결제 세부 정보를 업데이트하려면 조직의 소유자여야 합니다.

결제 관련 이메일을 받는 이메일 주소를 변경하려면 Docker Hub에 로그인하여 조직의 **Billing** 탭으로 이동합니다. **Payment Methods** > **Billing Information**을 선택합니다. **Email** 필드에 사용할 새 이메일 주소를 입력합니다. **Update**를 클릭하면 변경 사항이 적용됩니다.

결제 정보를 업데이트하는 자세한 방법은 [결제 정보 업데이트하기](../subscription-billing/index.md)를 참고하세요.

## 2021-03-22

### 새 기능

**Advanced Image Management 대시보드**

Docker가 저장소의 Docker 이미지를 보고 관리할 수 있는 Advanced Image Management 대시보드를 도입합니다.

## 2021-01-25

### 새 기능

Docker가 감사 로그를 도입합니다. 감사 로그는 팀 소유자가 조직과 저장소 수준에서 발생한 활동 목록을 볼 수 있는 새 기능입니다. 이 기능은 릴리스 날짜, 즉 **2021년 1월 25일부터** 활동을 추적하기 시작합니다.

이 기능의 자세한 내용과 사용 방법은 [활동 로그](../accounts/organization/activity-logs.md)를 참고하세요.

## 2020-11-10

### 새 기능

이제 **Repositories** 보기에 최근 풀하거나 푸시하지 않아 오래된 이미지가 표시됩니다. 자세한 내용은 [저장소 태그](repos/manage/access.md#view-repository-tags)를 참고하세요.

## 2020-10-07

### 새 기능

Docker가 Snyk를 사용하여 Docker 이미지의 취약점을 자동으로 스캔하는 Hub 취약점 스캔을 도입합니다. 자세한 내용은 [Hub 취약점 스캔](repos/manage/vulnerability-scanning.md)을 참고하세요.

## 2020-05-14

### 새 기능

- Docker가 클라우드 네이티브 개발을 위한 개발자 워크플로의 속도를 높이기 위해 시트당 요금을 매기는 새 가격 모델을 발표했습니다. 비공개 저장소 수와 동시 자동 빌드 수를 기준으로 하던 이전 요금제는 무제한 비공개 저장소를 포함하는 새 **Pro**와 **Team** 요금제로 바뀌었습니다. 자세한 내용은 [Docker 구독](../subscription-billing/index.md)을 참고하세요.

- Docker가 Docker Hub의 다운로드와 풀 요청에 다운로드 속도 제한을 적용했습니다. 이 제한은 사용자가 지정된 기간 안에 다운로드할 수 있는 객체의 수를 제한합니다. 자세한 내용은 [사용량과 한도](usage/index.md)를 참고하세요.

## 2019-11-04

### 개선

- [저장소 페이지](repos/index.md)와 관련된 모든 설정 및 탭을 업데이트하고 `cloud.docker.com`에서 `hub.docker.com`으로 옮겼습니다. 새 URL [https://hub.docker.com/repositories](https://hub.docker.com/repositories)에서 페이지에 접근할 수 있습니다.

### 알려진 문제

- 일부 공식 이미지의 스캔 결과가 나타나지 않습니다.

## 2019-10-21

### 새 기능

- **베타:** 이제 Docker Hub가 2단계 인증(2FA)을 지원합니다. 계정 설정의 **[Security](https://hub.docker.com/settings/security)** 섹션에서 활성화하세요.

    > 2FA 인증 기기와 복구 코드를 모두 잃어버리면 계정을 복구하지 못할 수 있습니다.

### 개선

- 보안 조치로, 2단계 인증을 활성화하면 Docker CLI에 로그인할 때 비밀번호 대신 개인 액세스 토큰이 필요합니다.

### 알려진 문제

- 일부 공식 이미지의 스캔 결과가 나타나지 않습니다.

## 2019-10-02

### 개선

- 이제 [조직 페이지](https://hub.docker.com/orgs)에서 바로 팀과 구성원을 관리할 수 있습니다. 각 조직 페이지는 이제 다음 탭으로 나뉩니다.

    - **새 기능:** Members - 이 페이지에서 직접 구성원을 관리합니다(삭제, 추가, 구성원의 팀 열기)
    - **새 기능:** Teams - 팀이나 사용자 이름으로 검색하고, 팀 페이지를 열어 팀을 관리합니다
    - **새 기능:** Invitees(초대가 있을 때만 나타나는 조건부 탭) - 이 탭에서 초대를 다시 보내거나 제거합니다
    - Repositories
    - Settings
    - Billing

### 버그 수정

- Kinematic이 Docker Hub에 연결하고 로그인할 수 없던 문제를 수정했습니다.

### 알려진 문제

- 일부 공식 이미지의 스캔 결과가 나타나지 않습니다.

## 2019-09-19

### 새 기능

- 이제 Docker Hub에서 [개인 액세스 토큰을 만들고](../security/access-tokens/personal-access-tokens.md) 이를 사용하여 Docker CLI에서 인증할 수 있습니다. 계정 설정의 새 **[Security](https://hub.docker.com/settings/security)** 섹션에서 찾을 수 있습니다.

### 알려진 문제

- 일부 공식 이미지의 스캔 결과가 나타나지 않습니다.

## 2019-09-16

### 개선

- 개인 계정의 [결제 페이지](../subscription-billing/plans/docker.md)를 업데이트했습니다. 새 URL [https://hub.docker.com/billing/plan](https://hub.docker.com/billing/plan)에서 페이지에 접근할 수 있습니다.

### 알려진 문제

- 일부 공식 이미지의 스캔 결과가 나타나지 않습니다.

## 2019-09-05

### 개선

- 이제 이미지 페이지의 `Tags` 탭에서 태그마다 다음과 같은 추가 정보를 제공합니다.

    - 태그와 연결된 다이제스트 목록
    - 빌드된 아키텍처
    - OS
    - 특정 태그의 이미지를 가장 최근에 업데이트한 사용자

- Docker 공식 이미지의 보안 스캔 요약을 업데이트했습니다.

### 알려진 문제

- 일부 공식 이미지의 스캔 결과가 나타나지 않습니다.
