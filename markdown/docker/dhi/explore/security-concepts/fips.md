<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/fips/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# FIPS

**구독:** Docker Hardened Images Select or Enterprise

## FIPS 140이란 무엇인가요?

[FIPS 140](https://csrc.nist.gov/publications/detail/fips/140/3/final)은 민감한 정보를 보호하는 암호화 모듈의 보안 요구 사항을 정의하는 미국 정부 표준입니다. 정부, 의료, 금융 서비스 같은 규제 환경에서 널리 사용됩니다.

FIPS 인증은 암호화 모듈이 엄격한 보안 표준을 충족하는지 확인하는 [NIST 암호화 모듈 검증 프로그램(CMVP)](https://csrc.nist.gov/projects/cryptographic-module-validation-program)에서 관리합니다.

## FIPS 준수가 중요한 이유

FIPS 140 준수는 정부, 의료, 금융, 국방처럼 민감한 데이터를 보호해야 하는 여러 규제 환경에서 필수이거나 강력히 권장됩니다. 이러한 표준은 안전한 모듈에 구현된 검증되고 신뢰할 수 있는 알고리즘을 사용하여 암호화 작업이 수행되도록 보장합니다.

검증된 암호화 모듈에 의존하는 소프트웨어 구성 요소를 사용하면 조직은 다음과 같은 이점을 얻을 수 있습니다.

- FIPS 140 검증을 받은 암호화를 요구하거나 강력히 권장하는 FedRAMP 같은
    연방 및 업계 의무 사항을 충족합니다.
- 안전하고 표준에 기반한 암호화 관행에 대한 검증 가능한 증거로 감사 준비
    상태를 입증합니다.
- 승인되지 않았거나 안전하지 않은 알고리즘(예: MD5)을 차단하고 환경 전반에서
    일관된 동작을 보장하여 보안 위험을 줄입니다.

## Docker Hardened Images가 FIPS 준수를 지원하는 방식

Docker Hardened Images는 누구나 사용할 수 있지만, FIPS 변형에는 유료 Docker Hardened Images 구독이 필요합니다.

Docker Hardened Images(DHI)에는 FIPS 140에 따라 검증된 암호화 모듈을 사용하는 변형이 포함되어 있습니다. 이러한 이미지는 표준을 충족하는 구성 요소를 포함하여 조직이 규정 준수 요구 사항을 충족하도록 돕기 위한 것입니다.

- FIPS 이미지 변형은 이미 FIPS 140에 따라 검증된 암호화 모듈을
    사용합니다.
- 이러한 변형은 규제나 규정 준수 요구가 있는 환경을 지원하기 위해 Docker가
    빌드하고 유지 관리합니다.
- Docker는 검증된 암호화 모듈의 사용을 문서화하는 서명된 테스트 증명을
    제공합니다. 이러한 증명은 내부 감사와 규정 준수 보고를 지원할 수
    있습니다.
- 엔트로피 소스(암호화 작업을 위한 난수 생성)는 기본 이미지에 따라 다릅니다.
    Debian 기반 이미지는 OpenSSL 엔트로피 소스를 사용하고, Alpine 기반 이미지는
    호스트 커널에서 엔트로피를 얻습니다.

!!! note "Note"

    FIPS 이미지 변형을 사용하면 규정 준수 요구 사항을 충족하는 데 도움이 되지만, 그것만으로 애플리케이션이나 시스템이 규정을 완전히 준수하게 되지는 않습니다. 규정 준수 여부는 더 넓은 시스템 안에서 이미지를 어떻게 통합하고 사용하는지에 달려 있습니다.

## FIPS를 지원하는 이미지 식별하기

FIPS를 지원하는 Docker Hardened Images는 Docker Hardened Images 카탈로그에서 **FIPS** 준수로 표시됩니다.

FIPS 이미지 변형이 있는 DHI 저장소를 찾으려면 [카탈로그를 검색](../../how-to/search-evaluate.md)하고 다음과 같이 합니다.

- 카탈로그 페이지에서 **Compliance** 필터를 사용하여 **FIPS**를 선택합니다.
- 개별 이미지 항목에서 **FIPS** 준수 표시를 찾습니다.

이러한 표시를 통해 FIPS 기반 규정 준수 요구를 지원하는 저장소를 빠르게 찾을 수 있습니다. FIPS를 지원하는 이미지 변형의 태그는 `3.13-fips`처럼 `-fips`로 끝납니다.

## FIPS 변형 사용하기

FIPS 변형을 사용하려면 저장소를 [미러링](../../how-to/mirror.md)한 다음 미러링된 저장소에서 FIPS 이미지를 풀해야 합니다.

## FIPS 증명 보기

Docker Hardened Images의 FIPS 변형에는 이미지에 포함된 실제 암호화 모듈을 나열하는 FIPS 증명이 들어 있습니다.

Docker Scout CLI를 사용하여 FIPS 증명을 가져와 검사할 수 있습니다.

```console
$ docker scout attest get \
  --predicate-type https://docker.com/dhi/fips/v0.1 \
  --predicate \
  dhi.io/<image>:<tag>
```

예를 들면 다음과 같습니다.

```console
$ docker scout attest get \
  --predicate-type https://docker.com/dhi/fips/v0.1 \
  --predicate \
  dhi.io/python:3.13-fips
```

증명 출력은 이미지에 포함된 암호화 모듈과 그 규정 준수 상태를 설명하는 JSON 배열입니다. 예를 들면 다음과 같습니다.

```json
[
  {
    "certification": "CMVP #4985",
    "certificationUrl": "https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/4985",
    "name": "OpenSSL FIPS Provider",
    "package": "pkg:dhi/openssl-provider-fips@3.1.2",
    "standard": "FIPS 140-3",
    "status": "active",
    "sunsetDate": "2030-03-10",
    "version": "3.1.2"
  }
]
```
