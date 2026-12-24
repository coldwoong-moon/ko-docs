<!-- 원문: https://docs.docker.com/scout/quickstart/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout 빠른 시작

Docker Scout는 이미지 내용을 분석하고, 감지한 패키지와 취약점에 대한 상세 보고서를 생성합니다. 이미지 분석으로 발견된 문제를 조치하는 방법도 제안할 수 있습니다.

이 가이드에서는 취약한 컨테이너 이미지를 예로 들어, Docker Scout를 사용하여 취약점을 식별하고 수정하며, 시간에 따른 이미지 버전을 비교하고, 결과를 팀과 공유하는 방법을 보여 줍니다.

## 1단계: 설정

[이 예제 프로젝트](https://github.com/docker/scout-demo-service)에는 따라 해 볼 수 있는 취약한 Node.js 애플리케이션이 들어 있습니다.

1. 저장소를 클론합니다.

    ```console
    $ git clone https://github.com/docker/scout-demo-service.git
    ```

2. 디렉터리로 이동합니다.

    ```console
    $ cd scout-demo-service
    ```

3. `docker login` 명령을 실행하거나 Docker Desktop으로 로그인하여 Docker 계정에 로그인되어 있는지 확인합니다.

4. 이미지를 빌드하고 `<ORG_NAME>/scout-demo:v1`로 푸시합니다. 여기서 `<ORG_NAME>`은 푸시할 Docker Hub 네임스페이스입니다.

    ```console
    $ docker build --push -t <ORG_NAME>/scout-demo:v1 .
    ```

## 2단계: Docker Scout 활성화하기

Docker Scout는 기본적으로 모든 로컬 이미지를 분석합니다. 원격 저장소의 이미지를 분석하려면 먼저 활성화해야 합니다. Docker Hub, Docker Scout Dashboard, CLI에서 활성화할 수 있습니다. [개요 가이드에서 방법을 알아보세요](index.md).

1. `docker login` 명령이나 Docker Desktop의 **Sign in** 버튼을 사용하여 Docker 계정에 로그인합니다.

2. 다음으로 `docker scout enroll` 명령을 사용하여 조직을 Docker Scout에 등록합니다.

    ```console
    $ docker scout enroll <ORG_NAME>
    ```

3. `docker scout repo enable` 명령으로 이미지 저장소에 Docker Scout를 활성화합니다.

    ```console
    $ docker scout repo enable --org <ORG_NAME> <ORG_NAME>/scout-demo
    ```

## 3단계: 이미지 취약점 분석하기

빌드한 후 `docker scout` CLI 명령을 사용하여 Docker Scout가 감지한 취약점을 확인합니다.

이 가이드의 예제 애플리케이션은 취약한 버전의 Express를 사용합니다. 다음 명령은 방금 빌드한 이미지에서 Express에 영향을 주는 모든 CVE를 표시합니다.

```console
$ docker scout cves --only-package express
```

Docker Scout는 기본적으로 가장 최근에 빌드한 이미지를 분석하므로, 이 경우에는 이미지 이름을 지정할 필요가 없습니다.

`docker scout cves` 명령에 대한 자세한 내용은 [`CLI reference documentation`](../reference/cli/docker/scout/cves.md)을 참고하세요.

## 4단계: 애플리케이션 취약점 수정하기

Docker Scout 분석 결과, 오래된 버전의 **express** 패키지로 인한 심각도 높음(high) 취약점 CVE-2022-24999가 발견되었습니다.

express 패키지의 4.17.3 버전에서 이 취약점이 수정되었습니다. 따라서 `package.json` 파일을 새 버전으로 업데이트합니다.

```diff
   "dependencies": {
-    "express": "4.17.1"
+    "express": "4.17.3"
   }
```

새 태그로 이미지를 다시 빌드하고 Docker Hub 저장소로 푸시합니다.

```console
$ docker build --push -t <ORG_NAME>/scout-demo:v2 .
```

`docker scout` 명령을 다시 실행하여 HIGH CVE-2022-24999가 더 이상 없는지 확인합니다.

```console
$ docker scout cves --only-package express
    ✓ Provenance obtained from attestation
    ✓ Image stored for indexing
    ✓ Indexed 79 packages
    ✓ No vulnerable package detected


  ## Overview

                      │                  Analyzed Image                   
  ────────────────────┼───────────────────────────────────────────────────
    Target            │  mobywhale/scout-demo:v2                   
      digest          │  ef68417b2866                                     
      platform        │ linux/arm64                                       
      provenance      │ https://github.com/docker/scout-demo-service.git  
                      │  7c3a06793fc8f97961b4a40c73e0f7ed85501857         
      vulnerabilities │    0C     0H     0M     0L                        
      size            │ 19 MB                                             
      packages        │ 1                                                 


  ## Packages and Vulnerabilities

  No vulnerable packages detected

```

## 5단계: 정책 준수 평가하기

특정 패키지를 기준으로 취약점을 살펴보는 것도 유용하지만, 공급망 관리를 개선하는 가장 효과적인 방법은 아닙니다.

Docker Scout는 이미지의 문제를 감지하고 수정하기 위한 더 높은 수준의 개념인 정책 평가도 지원합니다. 정책은 이미지가 조직의 공급망 요구 사항을 준수하는지 추적할 수 있게 해 주는, 사용자 지정 가능한 규칙 모음입니다.

정책 규칙은 조직마다 다르므로 어느 조직의 정책을 기준으로 평가할지 지정해야 합니다. `docker scout config` 명령을 사용하여 Docker 조직을 구성하세요.

```console
$ docker scout config organization <ORG_NAME>
    ✓ Successfully set organization to <ORG_NAME>
```

이제 `quickview` 명령을 실행하여 방금 빌드한 이미지의 준수 상태를 개략적으로 볼 수 있습니다. 이미지는 기본 정책 구성을 기준으로 평가됩니다. 다음과 비슷한 출력이 표시됩니다.

```console
$ docker scout quickview

...
Policy status  FAILED  (2/6 policies met, 2 missing data)

  Status │                  Policy                      │           Results
─────────┼──────────────────────────────────────────────┼──────────────────────────────
  ✓      │ No copyleft licenses                         │    0 packages
  !      │ Default non-root user                        │
  !      │ No fixable critical or high vulnerabilities  │    2C    16H     0M     0L
  ✓      │ No high-profile vulnerabilities              │    0C     0H     0M     0L
  ?      │ No outdated base images                      │    No data
  ?      │ Supply chain attestations                    │    No data
```

상태 열의 느낌표는 위반된 정책을 나타냅니다. 물음표는 평가를 완료하기에 메타데이터가 충분하지 않음을 나타냅니다. 체크 표시는 준수를 나타냅니다.

## 6단계: 준수 상태 개선하기

`quickview` 명령의 출력을 보면 개선할 여지가 있음을 알 수 있습니다. 이미지에 출처 증명과 SBOM 증명이 없어 일부 정책은 제대로 평가되지 못했습니다(`No data`). 또한 이미지는 몇 가지 평가에서 검사를 통과하지 못했습니다.

정책 평가는 단순히 취약점을 검사하는 것 이상의 일을 합니다. `Default non-root user` 정책을 예로 들어 보겠습니다. 이 정책은 이미지가 기본적으로 `root` 슈퍼유저로 실행되도록 설정되지 않게 하여 런타임 보안을 개선하는 데 도움이 됩니다.

이 정책 위반을 해결하려면 Dockerfile에 `USER` 명령을 추가하여 root가 아닌 사용자를 지정하세요.

```diff
  CMD ["node","/app/app.js"]
  EXPOSE 3000
+ USER appuser
```

또한 더 완전한 정책 평가 결과를 얻으려면 이미지에 SBOM 증명과 출처 증명이 첨부되어 있어야 합니다. Docker Scout는 출처 증명을 사용하여 이미지가 어떻게 빌드되었는지 파악하므로 더 나은 평가 결과를 제공할 수 있습니다.

증명이 있는 이미지를 빌드하려면 먼저 [containerd 이미지 저장소](../desktop/features/containerd.md)를 활성화하거나 `docker-container` 드라이버를 사용하는 사용자 지정 빌더를 생성해야 합니다. 기존 이미지 저장소는 출처 증명을 이미지에 첨부하는 수단인 매니페스트 목록을 지원하지 않습니다.

Docker Desktop에서 **Settings**를 엽니다. **General** 섹션에서 **Use containerd for pulling and storing images** 옵션이 선택되어 있는지 확인한 다음 **Apply**를 선택합니다. 이미지 저장소를 변경하면 다시 전환할 때까지 비활성 이미지 저장소의 이미지와 컨테이너가 일시적으로 숨겨집니다.

containerd 이미지 저장소를 활성화한 상태에서 새 `v3` 태그로 이미지를 다시 빌드합니다. 이번에는 `--provenance=true`와 `--sbom=true` 플래그를 추가합니다.

```console
$ docker build --provenance=true --sbom=true --push -t <ORG_NAME>/scout-demo:v3 .
```

## 7단계: Dashboard에서 보기

증명이 포함된 업데이트된 이미지를 푸시했으니, 이제 Docker Scout Dashboard라는 다른 관점에서 결과를 살펴볼 차례입니다.

1. [Docker Scout Dashboard](https://scout.docker.com/)를 엽니다.
2. Docker 계정으로 로그인합니다.
3. 왼쪽 탐색 메뉴에서 **Images**를 선택합니다.

이미지 페이지에는 Scout가 활성화된 저장소가 나열됩니다.

보려는 이미지의 행에서 링크를 제외한 아무 곳이나 선택하면 **Image details** 사이드바가 열립니다.

사이드바에는 저장소에 마지막으로 푸시된 태그의 준수 상태 개요가 표시됩니다.

!!! note "Note"

    정책 결과가 아직 나타나지 않았다면 페이지를 새로 고쳐 보세요. Docker Scout Dashboard를 처음 사용하는 경우 결과가 나타나기까지 몇 분이 걸릴 수 있습니다.

이미지 목록으로 돌아가 **Most recent image** 열에 있는 이미지 버전을 선택합니다. 그런 다음 페이지 오른쪽 상단에서 **Update base image** 버튼을 선택하여 정책을 살펴봅니다.

이 정책은 사용하는 기본 이미지가 최신인지 검사합니다. 예제 이미지가 오래된 `alpine` 버전을 기본 이미지로 사용하므로 현재 미준수 상태입니다.

**Recommended fixes for base image** 모달을 닫습니다. 정책 목록에서 정책 이름 옆에 있는 **View fixes** 버튼을 선택하면 위반에 대한 세부 정보와 해결 방법에 대한 권장 사항을 볼 수 있습니다.

이 경우 권장되는 조치는 기본 이미지를 새 버전으로 업데이트하는 것입니다. `package-ecosystem: "docker"`와 함께 GitHub Dependabot을 사용하면 기본 이미지 업데이트를 자동화할 수 있습니다.

## 요약

이 빠른 시작 가이드에서는 Docker Scout가 소프트웨어 공급망 관리를 지원하는 방법 중 일부를 간단히 살펴보았습니다.

- 저장소에 Docker Scout를 활성화하는 방법
- 이미지의 취약점 분석하기
- 정책과 준수
- 취약점을 수정하고 준수 상태 개선하기

## 다음 단계

타사 통합부터 정책 사용자 지정, 실시간 런타임 환경 모니터링까지 알아볼 내용이 훨씬 더 많습니다.

다음 섹션을 확인해 보세요.

- [이미지 분석](explore/analysis.md)
- [데이터 출처](https://docs.docker.com/scout/advisory-db-sources/)
- [Docker Scout Dashboard](explore/dashboard.md)
- [통합](integrations/index.md)
- [정책 평가](policy/index.md)
