<!-- 원문: https://docs.docker.com/dhi/explore/security-concepts/cves/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공통 취약점 및 노출(CVE)

## CVE란 무엇인가요?

CVE는 소프트웨어나 하드웨어에서 공개적으로 알려진 사이버 보안 결함입니다. 각 CVE에는 고유 식별자(예: CVE-2024-12345)가 할당되고 표준화된 설명이 포함되어 있어, 조직이 취약점을 일관되게 추적하고 해결할 수 있습니다.

Docker에서 CVE는 흔히 기본 이미지나 애플리케이션 의존성의 문제와 관련됩니다. 이러한 취약점은 사소한 버그부터 원격 코드 실행이나 권한 상승 같은 심각한 보안 위험까지 다양합니다.

## CVE는 왜 중요한가요?

CVE를 완화하기 위해 Docker 이미지를 정기적으로 스캔하고 업데이트하는 것은 안전하고 규정을 준수하는 환경을 유지하는 데 매우 중요합니다. CVE를 무시하면 다음과 같은 심각한 보안 침해로 이어질 수 있습니다.

- 무단 접근: 익스플로잇을 통해 공격자가 시스템에 무단으로 접근할 수
    있습니다.
- 데이터 유출: 민감한 정보가 노출되거나 도난당할 수 있습니다.
- 서비스 중단: 취약점이 서비스를 방해하거나 다운타임을 일으키는 데
    악용될 수 있습니다.
- 규정 위반: 알려진 취약점을 해결하지 않으면 업계 규정과 표준을 준수하지
    못하게 될 수 있습니다.

## Docker Hardened Images가 CVE 완화에 도움이 되는 방식

Docker Hardened Images(DHI)는 처음부터 CVE의 위험을 최소화하도록 만들어졌습니다. 보안을 우선하는 접근 방식을 채택하여, DHI는 CVE 완화에서 다음과 같은 여러 이점을 제공합니다.

- 공격 표면 감소: DHI는 불필요한 구성 요소와 패키지를 제거하는 distroless
    방식으로 빌드됩니다. 기존 이미지보다 최대 95% 작아지는 이러한 이미지 크기 감소는
    잠재적인 취약점의 수를 제한하여, 공격자가 불필요한 소프트웨어를 악용하기 더
    어렵게 만듭니다.

- 더 빠른 CVE 조치: Docker가 [엔터프라이즈급 SLA](https://www.docker.com/static/support-service-level-agreement-for-dhi.pdf)로 유지 관리하는
    DHI는 알려진 취약점을 해결하기 위해 지속적으로 업데이트됩니다. 심각도가
    critical 및 high인 CVE는 신속하게 패치되므로, 수동으로 개입하지 않아도 컨테이너가
    안전하게 유지됩니다.

- 선제적 취약점 관리: DHI를 활용하면 조직이 취약점을 선제적으로 관리할 수
    있습니다. 이미지에는 CVE 및 VEX(Vulnerability Exposure) 피드가 함께
    제공되므로, 팀이 잠재적인 위협에 대한 정보를 계속 파악하고 필요한 조치를
    신속하게 취할 수 있습니다.

## 이미지의 CVE 스캔하기

Docker 이미지의 CVE를 정기적으로 스캔하는 것은 안전한 컨테이너화 환경을 유지하는 데 필수적입니다. Docker Scout, Grype, Trivy로 Docker Hardened Images를 스캔하려면 [Docker Hardened Images 스캔하기](../../how-to/scan.md)를 참고하세요. Docker Hardened Images와 함께 작동하는 다른 스캐너는 [스캐너 통합](../scanner-integrations.md)을 참고하세요.

## VEX를 사용하여 악용할 수 없는 것으로 알려진 CVE 걸러 내기

Docker Hardened Images에는 이미지의 런타임 동작과 관련이 없는 취약점을 식별하는 서명된 [VEX(Vulnerability Exploitability eXchange)](vex.md) 증명이 포함되어 있습니다.

[DHI 권고 피드](../scanner-integrations.md#dhi-advisory-feed)를 사용하는 이미지의 경우, 피드를 읽는 스캐너는 OS 패키지 취약점을 보고하기 위해 VEX를 적용할 필요가 없습니다. Docker는 이러한 이미지에 대해서도 여전히 VEX 증명을 게시합니다.

Docker Scout는 이러한 VEX 문을 자동으로 적용하므로 수동으로 구성할 필요가 없습니다.

VEX를 지원하는 도구에서 사용할 VEX 증명을 수동으로 가져오려면 다음과 같이 합니다.

```console
$ docker scout vex get dhi.io/<image>:<tag> --output vex.json
```

!!! note "Note"

    이미지가 기기의 로컬에 있으면 이미지 이름 앞에 `registry://`를 붙여야 합니다. 예를 들어 `dhi.io/python:3.13` 대신 `registry://dhi.io/python:3.13`을 사용합니다.

예를 들면 다음과 같습니다.

```console
$ docker scout vex get dhi.io/python:3.13 --output vex.json
```

이렇게 하면 지정한 이미지의 VEX 문이 담긴 `vex.json` 파일이 만들어집니다. 그런 다음 VEX를 지원하는 도구에서 이 파일을 사용하여 악용할 수 없는 것으로 알려진 CVE를 걸러 낼 수 있습니다.
