<!-- 원문: https://docs.langchain.com/langsmith/regions-faq | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 리전 FAQ

!!! note

    각 리전의 URL과 데이터 저장 위치는 [클라우드 리전](cloud-regions.md)을 참고하세요. 각 리전에서 실행되는 클라우드 서비스는 [클라우드 아키텍처](cloud-architecture-and-scalability.md)를 참고하세요.

## 법률 및 규정 준수

#### *리전 인스턴스를 포함한 LangSmith는 어떤 개인정보 보호 및 데이터 보호 프레임워크를 준수하나요?*

LangSmith는 일반 데이터 보호 규정(GDPR)과 LangSmith 서비스에 적용되는 기타 법률 및 규정을 준수합니다. 또한 SOC 2 Type 2 인증을 받았으며 HIPAA를 준수합니다. 보안 정책과 태세에 대한 자세한 정보는 [trust.langchain.com](https://trust.langchain.com)에서 요청할 수 있습니다. 데이터 처리 부속 계약(DPA)을 체결하려면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하세요.

모델 하위 처리자와 데이터 처리를 포함한 LangSmith Engine의 보안 태세는 [Engine 보안](engine-security.md)을 참고하세요.

#### *회사가 특정 리전에 있지 않아도 그곳에서 데이터를 호스팅할 수 있나요?*

네, 위치와 관계없이 지원되는 리전 인스턴스에서 LangSmith 데이터를 호스팅할 수 있습니다.

#### *계약할 수 있는 EU 법인이 있나요?*

현재 고객 계약을 위한 EU 법인은 없습니다.

#### *특정 리전을 선택하면 다른 법적 조건이 적용되나요?*

지원되는 모든 클라우드 리전에서 조건은 같습니다.

## 기능

#### *특정 리전 인스턴스는 어떻게 사용하나요?*

[계정 및 API 키 설정 가이드](create-account-api-key.md)에 따라 계정과 API 키를 만드세요. 리전 드롭다운에서 올바른 리전을 선택해야 합니다.

#### *클라우드 관리형 LangSmith 리전 간에 기능 차이가 있나요?*

기능에 따라 각 리전의 출시 시점에 약간의 차이가 있을 수 있습니다. 그 외에는 지원되는 클라우드 리전의 기능이 동일합니다.

#### *한 조직이 서로 다른 리전에 워크스페이스를 둘 수 있나요?*

현재 LangSmith는 이를 지원하지 않습니다. 관심이 있다면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하고 사용 사례를 공유해 주세요.

#### *여러 리전의 조직을 연결하고 결제를 공유할 수 있나요?*

현재 LangSmith는 이를 지원하지 않습니다. 관심이 있다면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하고 사용 사례를 공유해 주세요.

#### *선택한 리전에는 어떤 데이터가 저장되나요?*

[리전별 저장](cloud-regions.md#regional-storage)을 참고하세요.

#### *조직의 리전은 어떻게 확인하나요?*

LangSmith UI를 열고 브라우저 주소 표시줄의 호스트 이름을 확인하세요. 각 리전에는 고유한 호스트 이름이 있습니다.

| LangSmith 리전 | 호스트 |
| --- | --- |
| GCP US | `smith.langchain.com` |
| GCP EU | `eu.smith.langchain.com` |
| GCP APAC | `apac.smith.langchain.com` |
| AWS US | `aws.smith.langchain.com` |
| Azure US | `azure.smith.langchain.com` |

#### *조직의 리전을 전환할 수 있나요?*

현재 리전 간 마이그레이션은 지원하지 않습니다. 이 기능에 관심이 있다면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하세요.

## 플랜 및 가격

#### *리전 인스턴스는 모든 LangSmith 플랜에서 사용할 수 있나요?*

네, 무료 플랜을 포함한 모든 플랜에서 지원되는 리전 인스턴스에 가입할 수 있습니다.

#### *리전별로 가격이 다른가요?*

아니요, 지원되는 모든 클라우드 리전에서 가격은 같습니다.

#### *리전 인스턴스를 사용하면 어떤 통화로 결제하나요?*

모든 LangSmith 플랜은 USD로 결제합니다.
