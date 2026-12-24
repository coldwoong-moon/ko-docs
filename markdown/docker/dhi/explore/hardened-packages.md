<!-- 원문: https://docs.docker.com/dhi/explore/hardened-packages/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened System Packages란 무엇인가요?

Docker Hardened System Packages는 OpenSSL과 curl처럼 Docker가 Alpine 및 Debian용으로 소스에서 빌드하는 시스템 라이브러리와 도구입니다. Docker는 이러한 빌드를 유지 관리하고, 보안 수정을 적용하며, 서명과 각 패키지가 어떻게 빌드되었는지에 대한 기록을 게시합니다.

패키지는 일반적으로 업스트림의 기능을 그대로 유지합니다. 이미지 강화는 셸을 제외하거나 루트가 아닌 사용자로 실행하는 등의 조치를 추가합니다.

## 소스에서 빌드

Docker는 자체 인프라에서 패키지를 빌드합니다. 대부분의 OS 패키지에 대해 Docker는 해당 배포판 릴리스에서 유지 관리되는 버전의 Debian 또는 Alpine 소스 패키지를 다시 빌드합니다. Docker는 이름과 의존성 같은 배포판의 패키지 메타데이터를 유지하므로, 패키지가 익숙한 배포판 도구와 함께 작동합니다.

Docker는 대상 배포판과의 호환성을 검증한 후 더 새로운 업스트림 릴리스를 패키징할 수도 있습니다. [Debian 13용 binutils 빌드](https://github.com/docker-hardened-images/catalog/blob/main/package/main/binutils-latest/debian-13/2.yaml)는 이 방식을 사용하여, Debian의 이전 버전을 다시 빌드하면 남아 있게 될 취약점을 해결합니다.

[Node.js](https://github.com/docker-hardened-images/catalog/blob/main/package/deb/main/node/debian-13/24.yaml)와 [Python](https://github.com/docker-hardened-images/catalog/blob/main/package/deb/main/python/debian-13/3.13.yaml) 같은 언어 런타임의 경우, Docker는 업스트림 소스에서 직접 빌드하고 자체 Debian 및 Alpine 패키지를 게시합니다. 이러한 패키지는 Docker Hardened Images(DHI)에서 사용하는 SDK, 툴체인, 빌드 환경을 지원합니다. 패키징을 직접 담당하므로 Docker는 이러한 패키지에 의존하는 이미지의 버전, 빌드 구성, 보안 패치를 더 유연하게 다룰 수 있습니다.

패키지 정의는 [DHI 카탈로그 저장소](https://github.com/docker-hardened-images/catalog/tree/main/package)에 공개되어 있습니다. 패키지 정의에는 소스 입력, 빌드 단계, Docker가 적용한 추가 패치가 기술되어 있습니다.

## 보안 수정과 호환성

curl이나 OpenSSL 같은 소프트웨어의 메인테이너가 보안 수정을 게시하면, Docker는 Debian이나 Alpine이 유지 관리하는 패키지 버전에 이를 적용할 수 있습니다. 이를 백포팅(backporting)이라고 합니다. 백포팅은 더 새로운 릴리스로 업그레이드하거나 배포판의 패키지 업데이트를 기다릴 필요 없이 기존 버전에 수정을 반영합니다.

예를 들어 Debian 13이 어떤 라이브러리의 `1.2.3` 버전을 제공하고 라이브러리 메인테이너가 `1.8.9`에서 보안 수정을 릴리스하면, Docker는 그 수정을 `1.2.3`에 적용하고 패치된 패키지를 게시할 수 있습니다. 애플리케이션은 추가 보안 수정이 적용된 상태로 Debian 13이 기대하는 버전을 계속 사용합니다.

[Debian curl 정의](https://github.com/docker-hardened-images/catalog/blob/main/package/deb/main/curl/debian-13/8.yaml)가 구체적인 예입니다. 이 정의는 Debian의 소스 패키지에서 시작하여 추가 CVE 패치를 적용하고, 그 결과를 Docker 패키지 리비전으로 빌드합니다.

### Debian 패키지 버전

APT는 패키지 버전을 사용하여 업그레이드를 인식합니다. Docker가 다시 빌드한 패키지는 그 기반이 된 Debian 패키지보다 뒤에 정렬되어야 하며, 동시에 이후의 Debian 업데이트가 더 새로운 것으로 정렬될 수 있어야 합니다. 예를 들어 [coreutils 정의](https://github.com/docker-hardened-images/catalog/blob/main/package/deb/main/coreutils/debian-13/9.yaml)는 Debian 소스 버전 `9.7-3`에서 `9.7-3+deb13u0+dhi6`을 빌드합니다.

Debian의 안정 업데이트 번호는 `u1`부터 시작합니다. Docker는 Debian 버전에 안정 업데이트 접미사가 없을 때 `u0`을 사용합니다. 이렇게 하지 않으면 `+dhi6` 같은 접미사가 `+deb13u1`보다 위로 정렬되므로, Debian의 보안 업데이트를 기반으로 다시 빌드한 패키지가 대체해야 할 패키지보다 오래된 것으로 보일 수 있습니다.

`u0`을 사용하면 Docker의 재빌드 카운터가 `6`에서 `0`으로 초기화되더라도, 이후의 Debian 업데이트를 기반으로 다시 빌드한 패키지가 더 새로운 것으로 정렬됩니다.

```text
9.7-3 < 9.7-3+deb13u0+dhi6 < 9.7-3+deb13u1+dhi0
```

Docker는 `+deb13u1` 같은 기존 Debian 업데이트 접미사를 유지하고 자체 재빌드 리비전을 덧붙입니다. `dhi` 리비전은 보안 수정의 개수가 아니라 Docker 재빌드를 식별합니다.

## 서명과 빌드 출처 증명

Docker는 암호화 서명과 패키지 수준의 증명을 제공합니다. 서명을 사용하면 패키지 관리자가 패키지가 Docker에서 제공된 것이고 변조되지 않았는지 확인할 수 있습니다. 빌드 출처 증명은 패키지를 빌드하는 데 사용된 입력과 프로세스를 기록하므로, 패키지를 소스까지 추적할 수 있습니다.

방법은 [패키지 검증하기](../how-to/hardened-packages.md#verify-packages)를 참고하세요.

## 패키지 수정이 이미지에 반영되는 방식

Docker는 패키지 업데이트를 게시하면 지원 기간 내에 있는 영향받는 DHI 이미지를 다시 빌드합니다. 이러한 이미지는 게시 전에 [이미지 빌드 및 테스트 프로세스](build-process.md)를 거칩니다.

수정을 사용하려면 업데이트된 이미지를 배포하세요. DHI를 기반으로 자체 이미지를 빌드하거나 자체 이미지에 강화된 패키지를 설치하는 경우, 업데이트된 기본 이미지나 패키지로 이미지를 다시 빌드하고 다시 배포하세요.

## 강화된 패키지 사용하기

지원되는 DHI 이미지에는 강화된 시스템 패키지가 포함되어 있습니다. 이미지 사용자 지정을 통해 추가하거나, Docker의 패키지 저장소를 사용하도록 [패키지 관리자를 구성](../how-to/hardened-packages.md#configure-the-package-manager)할 수도 있습니다. 해당 가이드에는 저장소 주소, 서명 키, 인증 방법이 포함되어 있습니다. 추가 보안 패치 패키지와 규정 준수 패키지에 대한 접근은 구독에 따라 다릅니다.

패키지 제공 여부, 구독 세부 정보, 설치, 검증에 대해서는 [Hardened System Packages 사용하기](../how-to/hardened-packages.md)를 참고하세요.

이미지 수준의 CIS 규정 준수와 그 범위는 [CIS 벤치마크](security-concepts/cis.md)를 참고하세요. 강화된 패키지를 사용하는 것만으로 자체 이미지의 CIS 규정 준수가 성립되지는 않습니다.
