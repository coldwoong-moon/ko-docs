<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/stig/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# STIG

**구독:** Docker Hardened Images Select or Enterprise

## STIG란 무엇인가요?

[보안 기술 구현 가이드(Security Technical Implementation Guides, STIG)](https://public.cyber.mil/stigs/)는 미국 국방정보체계국(DISA)이 게시하는 구성 표준입니다. 미국 국방부(DoD) 환경에서 사용되는 운영 체제, 애플리케이션, 데이터베이스, 기타 기술에 대한 보안 요구 사항을 정의합니다.

STIG는 취약점을 줄이기 위해 시스템이 안전하고 일관되게 구성되도록 돕습니다. 흔히 DoD의 범용 운영 체제 보안 요구 사항 가이드(General Purpose Operating System Security Requirements Guide, GPOS SRG) 같은 더 넓은 요구 사항을 기반으로 합니다.

## STIG 지침이 중요한 이유

미국 정부 시스템을 다루거나 지원하는 조직에는 STIG 지침을 따르는 것이 매우 중요합니다. 이는 DoD 보안 표준에 부합함을 입증하며 다음에 도움이 됩니다.

- DoD 시스템의 운영 승인(Authority to Operate, ATO) 프로세스 가속화
- 잘못된 구성과 악용 가능한 약점의 위험 감소
- 표준화된 기준선을 통한 감사 및 보고 간소화

연방 환경이 아니더라도, 보안을 중시하는 조직은 STIG를 강화된 시스템 구성의 벤치마크로 사용합니다.

STIG는 더 넓은 NIST 지침, 특히 연방 시스템의 보안 및 개인정보 보호 제어 항목 카탈로그를 정의하는 [NIST Special Publication 800-53](https://csrc.nist.gov/publications/sp800)에서 파생되었습니다. 800-53이나 관련 프레임워크(FedRAMP 등)의 준수를 추구하는 조직은 해당 제어 요구 사항을 충족하는 데 도움이 되는 구현 가이드로 STIG를 사용할 수 있습니다.

## Docker Hardened Images가 STIG 지침 적용에 도움이 되는 방식

Docker Hardened Images(DHI)에는 사용자 지정 STIG 기반 프로필로 스캔되고 서명된 STIG 스캔 증명이 포함된 STIG 변형이 있습니다. 이러한 증명은 감사와 규정 준수 보고를 지원할 수 있습니다.

Docker Hardened Images는 누구나 사용할 수 있지만, STIG 변형에는 Docker 구독이 필요합니다.

Docker는 GPOS SRG와 DoD 컨테이너 강화 프로세스 가이드(Container Hardening Process Guide)를 기반으로 이미지용 사용자 지정 STIG 기반 프로필을 만듭니다. DISA가 컨테이너 전용 STIG를 게시하지 않았기 때문에, 이러한 프로필은 STIG와 유사한 지침을 일관되고 검토 가능한 방식으로 컨테이너 환경에 적용하도록 도우며, 컨테이너 이미지에서 흔한 거짓 양성을 줄이도록 설계되었습니다.

## STIG 스캔 결과가 포함된 이미지 식별하기

STIG 스캔 결과가 포함된 Docker Hardened Images는 Docker Hardened Images 카탈로그에서 **STIG**로 표시됩니다.

STIG 이미지 변형이 있는 DHI 저장소를 찾으려면 [이미지를 살펴보고](../../tools/hub.md#images-page) 다음과 같이 합니다.

- 카탈로그 페이지에서 **Compliance** 필터를 사용하여 **STIG**를 선택합니다.
- 개별 이미지 항목에서 **STIG** 레이블을 찾습니다.

저장소 안에서 STIG 이미지 변형을 찾으려면 저장소의 **Images** 탭으로 이동하여 **Compliance** 열에 **STIG** 레이블이 있는 이미지를 찾으세요.

## STIG 변형 사용하기

STIG 변형을 사용하려면 저장소를 [미러링](../../how-to/mirror.md)한 다음 미러링된 저장소에서 STIG 이미지를 풀해야 합니다.

## STIG 스캔 결과 보기 및 검증하기

Docker는 각 STIG 대응 이미지에 대해 서명된 [STIG 스캔 증명](attestations.md)을 제공합니다. 이러한 증명에는 다음이 포함됩니다.

- 통과, 실패, 해당 없음 검사의 수를 포함한 스캔 결과
    요약
- 사용된 STIG 프로필의 이름과 버전
- HTML 및 XCCDF(XML) 형식의 전체 출력

### STIG 스캔 증명 보기

Docker Scout CLI를 사용하여 STIG 스캔 증명을 가져와 검사할 수 있습니다.

```console
$ docker scout attest get \
  --predicate-type https://docker.com/dhi/stig/v0.1 \
  --verify \
  --predicate \
  dhi.io/<image>:<tag>
```

### HTML 보고서 추출하기

사람이 읽을 수 있는 HTML 보고서를 추출하여 보려면 다음과 같이 합니다.

```console
$ docker scout attest get dhi.io/<image>:<tag> \
  --predicate-type https://docker.com/dhi/stig/v0.1 \
  --verify \
  --predicate \
  | jq -r '.[0].output[] | select(.format == "html").content | @base64d' > stig_report.html
```

### XCCDF 보고서 추출하기

다른 도구와 통합하기 위해 XML(XCCDF) 보고서를 추출하려면 다음과 같이 합니다.

```console
$ docker scout attest get dhi.io/<image>:<tag> \
  --predicate-type https://docker.com/dhi/stig/v0.1 \
  --verify \
  --predicate \
  | jq -r '.[0].output[] | select(.format == "xccdf").content | @base64d' > stig_report.xml
```

### STIG 스캔 요약 보기

전체 보고서 없이 스캔 요약만 보려면 다음과 같이 합니다.

```console
$ docker scout attest get dhi.io/<image>:<tag> \
  --predicate-type https://docker.com/dhi/stig/v0.1 \
  --verify \
  --predicate \
  | jq -r '.[0] | del(.output)'
```
