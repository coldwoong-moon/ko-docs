<!-- 원문: https://docs.docker.com/dhi/how-to/search-evaluate/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Images 검색 및 평가하기

## 카탈로그 검색하기

[Docker Hub 카탈로그](https://hub.docker.com/hardened-images/catalog)에서 이미지를 둘러보고, 검색하고, 범주별로 필터링할 수 있습니다. 카탈로그 인터페이스에 대한 자세한 내용은 [Docker Hub](../tools/hub.md)를 참고하세요.

또는 [DHI MCP 서버](../tools/mcp.md)를 사용하여 AI 어시스턴트에서 직접 카탈로그를 검색하고 살펴보거나, [DHI CLI](../tools/cli.md)를 사용하여 명령줄에서 카탈로그를 둘러볼 수 있습니다.

```console
$ docker dhi catalog list
```

이미지 유형, 이름 또는 규정 준수 요구 사항으로 필터링합니다.

```console
$ docker dhi catalog list --type image
$ docker dhi catalog list --filter python
$ docker dhi catalog list --fips
$ docker dhi catalog list --stig
```

사용 가능한 태그와 CVE 수를 포함한 저장소 세부 정보를 보려면 다음을 실행합니다.

```console
$ docker dhi catalog get python
```

## 이미지 비교 및 평가하기

Docker Scout를 사용하면 두 이미지의 차이를 분석할 수 있습니다. DHI를 표준 이미지와 비교하면 보안 개선 사항, 패키지 차이, 강화된 이미지를 도입할 때의 전반적인 이점을 이해하는 데 도움이 됩니다.

비교는 다음과 같은 경우에 유용합니다.

- 표준 이미지에서 DHI로 마이그레이션할 때 보안 개선 사항 평가하기
- 이미지 변형 사이의 패키지 및 취약점 차이 이해하기
- 사용자 지정이나 업데이트의 영향 평가하기

### 사전 요구 사항

이미지를 비교하기 전에 다음을 수행합니다.

- Docker Scout 비교 기능을 사용하려면 [Docker Desktop](../../desktop/index.md)을 설치합니다.
- Docker Hardened Images를 사용하려면 `dhi.io`에 로그인합니다.

    ```console
    $ docker login dhi.io
    ```

### 기본 비교

Docker Hardened Image를 다른 이미지와 비교하려면 [`docker scout compare`](../../reference/cli/docker/scout/compare.md) 명령을 사용합니다.

```console
$ docker scout compare dhi.io/<image>:<tag> \
    --to <comparison-image>:<tag> \
    --platform <platform>
```

예를 들어 DHI Node.js 이미지를 공식 Node.js 이미지와 비교하려면 다음을 실행합니다.

```console
$ docker scout compare dhi.io/node:22-debian13 \
    --to node:22 \
    --platform linux/amd64
```

출력의 맨 위에는 주요 비교 지표가 담긴 개요가 표시되고, 이어서 자세한 패키지 및 취약점 정보가 표시됩니다. 개요 예시는 다음과 같습니다.

```console
  ## Overview

                      │                    Analyzed Image                     │              Comparison Image
  ────────────────────┼───────────────────────────────────────────────────────┼─────────────────────────────────────────────
    Target            │  dhi.io/node:22-debian13                              │  node:22
      digest          │  55d471f61608                                         │  9ee3220f602f
      platform        │ linux/amd64                                           │ linux/amd64
      vulnerabilities │    0C     0H     0M     0L                            │    0C     1H     3M   153L     4?
                      │           -1     -3   -153     -4                     │
      size            │ 41 MB (-367 MB)                                       │ 408 MB
      packages        │ 19 (-726)                                             │ 745
```

### 변경되지 않은 패키지 필터링하기

변경되지 않은 패키지를 무시하고 차이점에만 집중하려면 `--ignore-unchanged` 플래그를 사용합니다.

```console
$ docker scout compare dhi.io/node:22-debian13 \
    --to node:22 \
    --platform linux/amd64 \
    --ignore-unchanged
```

이 출력은 두 이미지 사이에서 서로 다른 패키지와 취약점만 강조하여 보여 줍니다.
