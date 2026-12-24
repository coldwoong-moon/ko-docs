<!-- 원문: https://docs.langchain.com/langsmith/cloud-regions | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Cloud 리전

LangSmith Cloud 리전, 각 리전의 UI 및 API URL, 각 리전이 트레이스, 인증, 청구 데이터를 저장하는 위치를 설명합니다.

LangSmith Cloud는 Google Cloud Platform(GCP), Amazon Web Services(AWS), Microsoft Azure의 다섯 개 리전에서 실행됩니다. 조직의 데이터는 [리전별 저장소](#regional-storage)에 나열된 예외를 제외하고 가입한 리전에 저장됩니다. 가입한 뒤에는 조직을 다른 리전으로 옮길 수 없습니다.

!!! note

    각 리전에서 실행되는 클라우드 서비스는 [Cloud 아키텍처](cloud-architecture-and-scalability.md)를 참고하세요.

## 리전 URL

각 리전에는 고유한 URL이 있습니다.

| 리전 | URL | API URL |
| --- | --- | --- |
| GCP US (기본값) | [https://smith.langchain.com](https://smith.langchain.com) | `https://api.smith.langchain.com` |
| GCP EU | [https://eu.smith.langchain.com](https://eu.smith.langchain.com) | `https://eu.api.smith.langchain.com` |
| GCP APAC | [https://apac.smith.langchain.com](https://apac.smith.langchain.com) | `https://apac.api.smith.langchain.com` |
| AWS US | [https://aws.smith.langchain.com](https://aws.smith.langchain.com) | `https://aws.api.smith.langchain.com` |
| Azure US | [https://azure.smith.langchain.com](https://azure.smith.langchain.com) | `https://azure.api.smith.langchain.com` |

## 리전별 저장소

LangSmith Cloud는 가입이 이루어진 리전의 클라우드 위치에 트레이스와 애플리케이션 데이터를 저장합니다. 각 리전은 트레이스 수집과 분석에 리전별 트레이스 데이터 저장소를 사용합니다. 두 종류의 데이터는 다른 곳에 저장됩니다.

- **인증 데이터**: [Supabase](https://supabase.com)가 AWS에서 인증 및 권한 부여 데이터를 호스팅하며, 위치는 Supabase 열에 나와 있습니다. 이 위치는 리전의 클라우드 위치와 다를 수 있습니다. 예를 들어 Azure US 리전은 Azure `centralus`(아이오와)에서 실행되지만 인증 데이터는 AWS `us-east-1`(버지니아 북부)에 있습니다.
- **청구 데이터**: 결제 및 청구 정보는 [리전과 무관한 저장소](#region-independent-storage)에 설명된 대로 미국에 저장됩니다.

| 리전 | 클라우드 위치 | Supabase | 트레이스 데이터 저장소 | [LangSmith Agent Server](agent-server.md) 도메인 |
| --- | --- | --- | --- | --- |
| GCP US | GCP us-central1 (Iowa) | AWS us-east-1 (N. Virginia) | [ClickHouse Cloud](https://clickhouse.com/cloud), us-central1 (Iowa) | `*.us.langgraph.app` |
| GCP EU | GCP europe-west4 (Netherlands) | AWS eu-central-1 (Germany) | ClickHouse Cloud, europe-west4 (Netherlands) | `*.eu.langgraph.app` |
| GCP APAC | GCP australia-southeast1 (Sydney) | AWS ap-southeast-2 (Sydney) | ClickHouse Cloud, australia-southeast1 (Sydney) | `*.apac.langgraph.app` |
| AWS US | AWS us-east-2 (Ohio) | AWS us-east-2 (Ohio) | ClickHouse Cloud, us-east-2 (Ohio) | `*.aws.us.langgraph.app` |
| Azure US | Azure centralus (Iowa) | AWS us-east-1 (N. Virginia) | SmithDB, centralus (Iowa) | `*.azure.us.langgraph.app` |

LangSmith의 Agent Server는 리전의 나머지 부분과 같은 클라우드 위치에서 실행됩니다.

## 리전과 무관한 저장소

다음에 나열된 데이터는 미국에만 저장됩니다.

- Stripe와 Metronome을 사용하는 결제 및 청구 정보

## 함께 보기

- [리전 FAQ](regions-faq.md): 리전별 인스턴스에 대한 규정 준수, 리전 선택, 요금 관련 질문
- [Cloud 아키텍처](cloud-architecture-and-scalability.md): 각 리전의 구성 요소와 클라우드 서비스
- [API 속도 제한](cloud-rate-limits.md): 각 리전의 엔드포인트별 제한
