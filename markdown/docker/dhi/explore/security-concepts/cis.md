<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/cis/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CIS 벤치마크

## CIS Docker 벤치마크란 무엇인가요?

[CIS Docker 벤치마크](https://www.cisecurity.org/benchmark/docker)는 [CIS(Center for Internet Security)](https://www.cisecurity.org/)가 개발하고 세계적으로 인정받는 CIS 벤치마크의 일부입니다. 컨테이너 호스트, Docker 데몬, 컨테이너 이미지, 컨테이너 런타임을 포함하여 Docker 컨테이너 생태계의 모든 측면에 대한 권장 보안 구성을 정의합니다.

## CIS 벤치마크 준수가 중요한 이유

CIS Docker 벤치마크를 따르면 조직은 다음과 같은 이점을 얻을 수 있습니다.

- 널리 인정받는 강화 지침으로 보안 위험을 줄입니다.
- CIS 제어 항목을 참조하는 규제 또는 계약상 요구 사항을 충족합니다.
- 팀 전반에서 이미지와 Dockerfile 관행을 표준화합니다.
- 공개 표준에 근거한 구성 결정으로 감사 준비 상태를 입증합니다.

## Docker Hardened Images가 CIS 벤치마크를 준수하는 방식

Docker Hardened Images(DHI)는 보안을 염두에 두고 설계되었으며, 컨테이너 이미지와 Dockerfile 구성에 적용되는 범위에서 CIS Docker 벤치마크의 관련 제어 항목을 준수하는 것으로 검증되었습니다.

CIS 준수 DHI는 섹션 4의 모든 제어 항목을 준수하며, 유일한 예외는 [Docker가 공식적으로 종료한](https://www.docker.com/blog/retiring-docker-content-trust/) Docker Content Trust(DCT)를 요구하는 제어 항목입니다. 대신 DHI는 Cosign을 사용하여 [서명](signatures.md)되므로 훨씬 더 높은 수준의 진위성과 무결성을 제공합니다. CIS 준수 DHI로 시작하면 팀이 벤치마크의 이미지 수준 모범 사례를 더 빠르고 자신 있게 도입할 수 있습니다.

!!! note "Note"

    CIS Docker 벤치마크에는 호스트, 데몬, 런타임에 대한 제어 항목도 포함되어 있습니다. CIS 준수 DHI는 이미지와 Dockerfile 범위(섹션 4)만 다룹니다. 전체적인 준수 여부는 여전히 더 넓은 환경을 어떻게 구성하고 운영하는지에 달려 있습니다.

## CIS 준수 이미지 식별하기

CIS 준수 이미지는 Docker Hardened Images 카탈로그에서 **CIS**로 표시됩니다. 이를 찾으려면 [카탈로그를 검색](../../how-to/search-evaluate.md)하여 개별 항목에서 **CIS** 표시를 확인하세요.

## 벤치마크 받기

최신 CIS Docker 벤치마크는 CIS에서 직접 다운로드하세요.
<https://www.cisecurity.org/benchmark/docker>
