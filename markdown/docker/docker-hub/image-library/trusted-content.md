<!-- 원문: https://docs.docker.com/docker-hub/image-library/trusted-content/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 신뢰할 수 있는 콘텐츠

Docker Hub의 신뢰할 수 있는 콘텐츠는 개발자가 사용하는 자원의 안정성과 보안을 확신할 수 있도록 설계된 고품질의 안전한 이미지를 선별해 제공합니다. 이 이미지는 안정적이고, 정기적으로 업데이트되며, 업계 모범 사례를 준수하므로 애플리케이션을 빌드하고 배포하는 튼튼한 기반이 됩니다. Docker Hub의 신뢰할 수 있는 콘텐츠에는 Docker Official Images, Docker Hardened Images와 차트, Verified Publisher 이미지, Docker-Sponsored Open Source Software 이미지가 포함됩니다.

## Docker Official Images

Docker Official Images는 Docker Hub에서 호스팅되는 선별된 Docker 저장소 집합입니다.

Docker는 프로젝트에서 Docker Official Images를 사용하도록 권장합니다. 이 이미지는 명확한 문서를 갖추고, 모범 사례를 장려하며, 정기적으로 업데이트됩니다. Docker Official Images는 가장 일반적인 사용 사례를 지원하므로 새로운 Docker 사용자에게 적합합니다. 고급 사용자는 더 전문화된 이미지 변형의 이점을 누리고 `Dockerfile` 학습 과정의 일부로 Docker Official Images를 검토할 수 있습니다.

!!! note "Note"

    Docker Official Images 사용에는 [Docker 서비스 약관](https://www.docker.com/legal/docker-terms-service/)이 적용됩니다.

이 이미지는 대다수 사용자의 출발점 역할을 하는 필수 베이스 저장소를 제공합니다.

여기에는 [Ubuntu](https://hub.docker.com/_/ubuntu/)와 [Alpine](https://hub.docker.com/_/alpine/) 같은 운영 체제, [Python](https://hub.docker.com/_/python)과 [Node](https://hub.docker.com/_/node) 같은 프로그래밍 언어 런타임, [memcached](https://hub.docker.com/_/memcached)와 [MySQL](https://hub.docker.com/_/mysql) 같은 그 밖의 필수 도구가 포함됩니다.

이 이미지는 Docker Hub에서 [가장 안전한 이미지](https://www.docker.com/blog/enhancing-security-and-transparency-with-docker-official-images/)에 속합니다. Docker Official Images는 Docker Hub에서 가장 인기 있는 이미지에 속하므로 이는 특히 중요합니다. 일반적으로 Docker Official Images에는 CVE가 있는 패키지가 거의 없거나 전혀 없습니다.

이 이미지는 [Dockerfile 모범 사례](../../build/building/best-practices.md)의 본보기이며, 다른 Dockerfile 작성자가 참고할 수 있는 명확한 문서를 제공합니다.

이 프로그램에 속한 이미지에는 Docker Hub에서 특별한 배지가 있어 Docker Official Images에 속한 프로젝트를 더 쉽게 식별할 수 있습니다.

![Docker 공식 이미지 배지](../../../../docker/docker-hub/images/official-image-badge-iso.png)

### 지원되는 태그와 해당 Dockerfile 링크

각 Docker Official Image의 저장소 설명에는 현재의 모든 태그와 그 태그의 이미지를 만든 Dockerfile 링크를 나열하는 **Supported tags and respective Dockerfile links** 절이 있습니다. 이 절의 목적은 사용할 수 있는 이미지 변형을 보여 주는 것입니다.

![예: Ubuntu에서 지원되는 태그](../../../../docker/docker-hub/images/supported_tags.webp)

같은 줄에 나열된 태그는 모두 같은 하위 이미지를 가리킵니다. 여러 태그가 같은 이미지를 가리킬 수 있습니다. 예를 들어 `ubuntu` Docker Official Images 저장소에서 가져온 앞의 스크린숏에서 `24.04`, `noble-20240225`, `noble`, `devel` 태그는 모두 같은 이미지를 가리킵니다.

Docker Official Image의 `latest` 태그는 사용 편의성에 최적화된 경우가 많으며 개발자 도구와 빌드 도구 같은 다양하고 유용한 소프트웨어를 포함합니다. 이미지에 `latest` 태그를 지정하는 것은 사실상 이미지 유지 관리자가 그 이미지를 기본값으로 사용하도록 제안하는 것입니다. 다시 말해 어떤 태그를 사용할지 모르거나 하위 소프트웨어에 익숙하지 않다면 `latest` 이미지로 시작하는 것이 좋습니다. 소프트웨어와 이미지 변형에 대한 이해가 깊어지면 요구에 더 잘 맞는 다른 이미지 변형을 찾게 될 수 있습니다.

### slim 이미지

[Node.js](https://hub.docker.com/_/node/), [Python](https://hub.docker.com/_/python/), [Ruby](https://hub.docker.com/_/ruby/) 같은 여러 언어 스택에는 더 적은 패키지로 가볍고 프로덕션에 바로 사용할 수 있는 베이스 이미지를 제공하도록 설계된 `slim` 태그 변형이 있습니다.

`slim` 이미지의 일반적인 사용 패턴은 [다단계 빌드](../../build/building/multi-stage.md)의 최종 단계에서 베이스 이미지로 사용하는 것입니다. 예를 들어 빌드의 첫 번째 단계에서 `latest` 변형을 사용해 애플리케이션을 빌드한 다음 `slim` 변형을 기반으로 하는 최종 단계에 애플리케이션을 복사합니다. 다음은 `Dockerfile` 예입니다.

```dockerfile
FROM node:latest AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . ./
FROM node:slim
WORKDIR /app
COPY --from=build /app /app
CMD ["node", "app.js"]
```

### Alpine 이미지

많은 Docker Official Images 저장소는 `alpine` 변형도 제공합니다. 이 이미지는 Debian이나 Ubuntu가 아니라 [Alpine Linux](https://www.alpinelinux.org/) 배포판을 기반으로 빌드됩니다. Alpine Linux는 컨테이너 이미지에 작고 단순하며 안전한 기반을 제공하는 데 중점을 두며, Docker Official Images의 `alpine` 변형은 일반적으로 필요한 패키지만 설치하는 것을 목표로 합니다. 그 결과 Docker Official Images의 `alpine` 변형은 일반적으로 `slim` 변형보다 훨씬 더 작습니다.

유의해야 할 주요 사항은 Alpine Linux가 [glibc](https://www.gnu.org/software/libc/) 대신 [musl libc](https://musl.libc.org/)를 사용한다는 점입니다. 또한 이미지 크기를 최소화하기 위해 Alpine 기반 이미지는 기본적으로 Git이나 Bash 같은 도구를 포함하지 않는 경우가 많습니다. 프로그램의 libc 요구 사항이나 가정의 깊이에 따라 누락된 라이브러리나 도구 때문에 문제가 발생할 수 있습니다.

Alpine 이미지를 베이스로 사용할 때 프로그램을 Alpine Linux와 musl에 호환되게 만들려면 다음 옵션을 고려하세요.

- musl libc에 대해 프로그램을 컴파일합니다.
- glibc 라이브러리를 프로그램에 정적으로 링크합니다.
- C 의존성을 완전히 피합니다(예: CGO 없이 Go 프로그램 빌드).
- Dockerfile에서 필요한 소프트웨어를 직접 추가합니다.

익숙하지 않다면 패키지를 설치하는 방법의 예를 Docker Hub의 `alpine` 이미지 [설명](https://hub.docker.com/_/alpine)에서 참고하세요.

### 코드명

Toy Story 등장인물처럼 보이는 단어(예: `bookworm`, `bullseye`, `trixie`)나 형용사(예: `jammy`, `noble`)가 있는 태그는 베이스 이미지로 사용하는 Linux 배포판의 코드명을 나타냅니다. Debian 릴리스 코드명은 [Toy Story 등장인물을 기반으로 하며](https://en.wikipedia.org/wiki/Debian_version_history#Naming_convention), Ubuntu의 코드명은 "형용사 동물" 형태입니다. 예를 들어 Ubuntu 24.04의 코드명은 "Noble Numbat"입니다.

많은 Docker Official Images가 여러 하위 배포판 버전을 기반으로 빌드된 변형(예: `postgres:bookworm`과 `postgres:trixie`)을 제공하므로 Linux 배포판 표시가 도움이 됩니다.

### 그 밖의 태그

Docker Official Images 태그에는 여기서 설명한 것 외에도 이미지 변형의 목적에 대한 다른 힌트가 있을 수 있습니다. 이런 태그 변형은 Docker Official Images 저장소 문서에 설명되어 있는 경우가 많습니다. "How to use this image"와 "Image Variants" 절을 읽으면 이런 변형을 사용하는 방법을 이해하는 데 도움이 됩니다.

### 실패한 풀 문제 해결하기

Docker Official Images를 가져오는 데 실패한다면 `DOCKER_CONTENT_TRUST` 환경 변수가 `1`로 설정되어 있는지 확인하세요. Docker Content Trust는 지원이 종료되고 있으며 이 서비스는 더 이상 이미지를 가져오는 데 안정적이지 않습니다. 풀 실패를 해결하려면 `DOCKER_CONTENT_TRUST`를 설정 해제하세요. 자세한 내용은 [Docker Content Trust(DCT)](https://docs.docker.com/retired/#docker-content-trust-dct)를 참고하세요.

## Docker Hardened Images

Docker Hardened Images(DHI)는 Docker가 유지 관리하는 최소한의, 안전하고, 프로덕션에 바로 사용할 수 있는 컨테이너 베이스 이미지와 애플리케이션 이미지입니다. DHI에는 업스트림 소스로 빌드되어 Docker Hub에 OCI 아티팩트로 게시되는, Docker가 제공하는 강화된 Helm 차트도 포함됩니다.

DHI는 도구를 거의 또는 전혀 바꾸지 않고 기존 Docker 워크플로에 맞으면서 취약점을 줄이고 규정 준수를 단순하게 하도록 설계되었습니다. Docker는 DHI 이미지의 CVE를 0에 가깝게 유지하며, DHI 이미지와 차트에는 SBOM과 출처 증명 같은 서명된 보안 메타데이터가 포함됩니다. Docker Hub에서 이 메타데이터를 볼 수 있습니다. 자세한 내용은 [보안 메타데이터](security-metadata.md)를 참고하세요.

이미지와 차트 저장소에는 Docker Hub에서 특별한 배지가 있어 신뢰할 수 있는 DHI 콘텐츠를 더 쉽게 식별할 수 있습니다.

![Docker Hardened Image 배지](../../../../docker/docker-hub/images/dhi-image-label.png)

![Docker Hardened Chart 배지](../../../../docker/docker-hub/images/dhi-chart-label.png)

사용할 수 있는 저장소를 둘러보려면 [Docker Hardened Images 카탈로그](https://hub.docker.com/hardened-images/catalog)를 참고하세요. 구현 안내는 [Docker Hardened Images](https://docs.docker.com/dhi/)를 참고하세요.

## Verified Publisher 이미지

Docker Verified Publisher 프로그램은 Docker가 검증한 상용 게시자의 고품질 이미지를 제공합니다.

이 이미지는 개발 팀이 안전한 소프트웨어 공급망을 구축하도록 돕고, 과정 초기에 악성 콘텐츠에 노출되는 것을 최소화해 나중에 시간과 비용을 절약하게 합니다.

이 프로그램에 속한 이미지에는 Docker Hub에서 특별한 배지가 있어 Docker가 고품질 상용 게시자로 검증한 프로젝트를 사용자가 더 쉽게 식별할 수 있습니다.

![Docker-Verified Publisher 배지](../../../../docker/docker-hub/images/verified-publisher-badge-iso.png)

## Docker-Sponsored Open Source Software 이미지

Docker-Sponsored Open Source Software(OSS) 프로그램은 Docker가 후원하는 오픈 소스 프로젝트가 게시하고 유지 관리하는 이미지를 제공합니다.

이 프로그램에 속한 이미지에는 Docker Hub에서 특별한 배지가 있어 Docker가 신뢰할 수 있고 안전하며 활발한 오픈 소스 프로젝트로 검증한 프로젝트를 사용자가 더 쉽게 식별할 수 있습니다.

Docker-Sponsored Open Source 배지
