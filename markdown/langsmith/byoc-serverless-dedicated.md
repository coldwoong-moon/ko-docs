<!-- 원문: https://docs.langchain.com/langsmith/byoc-serverless-dedicated | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC의 서버리스 배포와 전용 배포

BYOC 데이터 플레인에서 0으로 스케일링되는 서버리스 배포와 자체 PostgreSQL 인스턴스를 갖는 전용 배포를 활성화합니다.

BYOC 데이터 플레인은 두 가지 선택적 배포 유형을 지원합니다. **Serverless**는 유휴 상태일 때 0으로 스케일링되고, **Dedicated**는 자체 PostgreSQL 인스턴스와 함께 계속 켜져 있습니다. 각 유형은 요청을 받으면 LangChain이 활성화합니다. 요청 절차와 BYOIAM 설정은 [BYOC 선택 기능](byoc-optional-features.md)을 참고하세요.

## 0으로 스케일링 활성화하기

서버리스 배포는 유휴 기간이 지나면 0으로 스케일링되고 요청이 들어오면 다시 시작합니다. 유휴 기간 뒤의 첫 요청은 더 오래 걸릴 수 있습니다. 서버리스 배포는 데이터 플레인의 PostgreSQL 서버를 공유합니다.

LangChain이 0으로 스케일링을 활성화하기 전에 다음을 수행합니다.

- **BYOIAM을 사용하는 Google Cloud**: `scale_to_zero = true`를 적용해 서버리스 배포 데이터베이스를 관리하는 서비스 계정을 만듭니다.
- **고객 관리형 DNS를 사용하는 AWS**: 데이터 플레인 호스트 이름과 같은 내부 Network Load Balancer로 확인되는 `*.<data-plane-hostname>` 와일드카드 DNS 레코드를 추가합니다. 기존 호스트 이름 레코드는 그대로 둡니다.
- **모든 클라우드**: 클라우드 계정에 PostgreSQL 서버를 추가할 용량과 할당량이 있는지 확인합니다. 네트워킹이나 오토스케일링을 직접 구성했다면 호환되는지 지원팀에 확인을 요청합니다.

활성화한 뒤에는 배포를 시작하고 **Deployment type**을 **Serverless**로 설정합니다. LangGraph API를 실행하는 Agent Server에서는 0.13.0 이상 버전을 사용하고 **Scale down after**에서 유휴 기간을 선택합니다. 배포 리스너나 사용자 지정 네임스페이스는 선택하지 마세요. 데이터 플레인에 연결할 수 있는 네트워크에서 배포 URL을 테스트합니다.

## 전용 배포 활성화하기

전용 배포는 계속 켜져 있으며 별도의 관리형 PostgreSQL 인스턴스를 받습니다. 처음에는 Small 컴퓨팅 티어로 시작합니다. 전용 배포를 활성화하려면 다음을 수행합니다.

1. BYOIAM을 사용한다면 LangChain이 기능을 활성화하기 전에 `dedicated_deployments = true`를 적용합니다.
2. Azure에서는 PostgreSQL 서브넷용으로 데이터 플레인의 가상 네트워크 안에서 겹치지 않는 IPv4 CIDR을 지원팀에 제공합니다. 예상하는 데이터베이스 수에 맞춰 `/26` 이상 크기의 서브넷을 사용합니다.
3. LangChain이 기능을 활성화한 뒤 배포를 시작하고 배포 리스너를 선택하지 않은 채 **Dedicated**를 선택합니다.
4. 생성한 뒤 컴퓨팅이나 데이터베이스 티어를 바꾸려면 배포를 열고 **Settings** > **Scaling**으로 이동합니다.

AWS에서 전용 데이터베이스는 [직접 제공한 보안 그룹](byoc-byovpc-aws.md)을 포함해 데이터 플레인의 PostgreSQL 보안 그룹을 사용합니다. 전용 배포를 끌 계획이라면 LangChain에 기능 비활성화를 요청하거나 Terraform 권한을 제거하기 전에 배포를 삭제하세요. 그러지 않으면 데이터베이스가 계속 실행되면서 요금이 발생할 수 있습니다.
