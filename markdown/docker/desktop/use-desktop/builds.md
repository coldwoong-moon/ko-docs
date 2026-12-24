<!-- 원문: https://docs.docker.com/desktop/use-desktop/builds/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop의 Builds 뷰 살펴보기

**Builds** 뷰는 Docker Desktop에서 직접 빌드 기록을 검사하고, 활성 빌드를 모니터링하고, 빌더를 관리할 수 있는 대화형 인터페이스를 제공합니다.

기본적으로 **Build history** 탭에는 완료된 빌드 목록이 날짜순(최신순)으로 정렬되어 표시됩니다. 진행 중인 빌드를 보려면 **Active builds** 탭으로 전환하세요.

[Docker Build Cloud](../../build-cloud/index.md)를 통해 클라우드 빌더에 연결되어 있다면, Builds 뷰에는 같은 클라우드 빌더에 연결된 다른 팀원의 활성 또는 완료된 클라우드 빌드도 나열됩니다.

!!! note "Note"

    Windows 컨테이너 이미지 빌드는 레거시 빌더를 사용하므로 **Builds** 뷰에 나타나지 않습니다. 여기에는 BuildKit 기반 빌드만 표시됩니다.

## 빌드 목록 표시

**Builds** 뷰에는 빌드 기록과 현재 진행 중인 빌드가 표시됩니다.

활성 상태로 실행 중인 빌더의 빌드만 나열됩니다. 제거되었거나 중지된 빌더의 빌드는 표시되지 않습니다.

클래식 UI에서 Gordon을 사용할 수 있는 경우, 빌드 기록 행에 "Why did this build fail?"과 같은 AI 추천 질문이 제공될 수 있습니다.

### 빌더 설정

!!! important "Important"

    클래식 UI에서만 사용할 수 있습니다.

오른쪽 위에는 현재 선택된 빌더의 이름이 표시되며, **Builder settings** 버튼을 사용하면 Docker Desktop 설정에서 [빌더를 관리](#manage-builders)할 수 있습니다.

### 빌드 가져오기

!!! important "Important"

    클래식 UI에서만 사용할 수 있습니다.

**Import builds** 버튼을 사용하면 다른 사람의 빌드나 CI 환경에서 수행된 빌드의 빌드 기록을 가져올 수 있습니다. 빌드 기록을 가져오면 해당 빌드의 로그, 트레이스 및 기타 데이터에 Docker Desktop에서 직접 완전히 접근할 수 있습니다.

`docker/build-push-action`과 `docker/bake-action` GitHub Actions의 [빌드 요약](../../build/ci/github-actions/build-summary.md)에는 Docker Desktop으로 CI 작업을 검사할 수 있도록 빌드 기록을 다운로드하는 링크가 포함되어 있습니다.

## 빌드 검사

빌드를 검사하려면 목록에서 보려는 빌드를 선택합니다. 검사 뷰에는 여러 탭이 있습니다.

**Info** 탭에는 빌드에 대한 세부 정보가 표시됩니다.

멀티 플랫폼 빌드를 검사하는 경우, 이 탭의 오른쪽 위에 있는 드롭다운 메뉴를 사용하여 특정 플랫폼의 정보만 필터링할 수 있습니다.

=== "New UI"

    **Info** 탭은 총 빌드 시간, 캐시, 총 단계 수 등에 대한 정보도 제공합니다.

=== "Classic UI"

    클래식 UI에서 **Source details** 섹션에는 [프런트엔드](../../build/buildkit/frontend.md)에 대한 정보와, 사용 가능한 경우 빌드에 사용된 소스 코드 저장소에 대한 정보가 표시됩니다.

    ### 빌드 시간

    **Info** 탭의 **Build timing** 섹션에는 빌드 실행을 다양한 각도에서 분석하여 보여 주는 차트가 있습니다.

    - **Real time**은 빌드를 완료하는 데 걸린 실제 경과 시간(wall-clock time)을 나타냅니다.
    - **Accumulated time**은 모든 단계의 총 CPU 시간을 나타냅니다.
    - **Cache usage**는 빌드 작업이 캐시된 정도를 나타냅니다.
    - **Parallel execution**은 빌드 실행 시간 중 단계를 병렬로 실행하는 데 쓰인 시간을 나타냅니다.

    차트의 색상과 범례 키는 여러 빌드 작업을 나타냅니다. 빌드 작업은 다음과 같이 정의됩니다.

    | 빌드 작업 | 설명 |
    | :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
    | Local file transfers | 클라이언트에서 빌더로 로컬 파일을 전송하는 데 걸린 시간입니다. |
    | File operations | 빌드에서 파일을 생성하고 복사하는 모든 작업입니다. 예를 들어 Dockerfile 프런트엔드의 `COPY`, `WORKDIR`, `ADD` 명령어는 모두 파일 작업을 발생시킵니다. |
    | Image pulls | 이미지를 풀하는 데 걸린 시간입니다. |
    | Executions | 컨테이너 실행입니다. 예를 들어 Dockerfile 프런트엔드에서 `RUN` 명령어로 정의된 명령이 해당합니다. |
    | HTTP | `ADD`를 사용한 원격 아티팩트 다운로드입니다. |
    | Git | **HTTP**와 같지만 Git URL에 해당합니다. |
    | Result exports | 빌드 결과를 내보내는 데 걸린 시간입니다. |
    | SBOM | [SBOM 증명](../../build/metadata/attestations/sbom.md)을 생성하는 데 걸린 시간입니다. |
    | Idle | 빌드 워커의 유휴 시간입니다. [최대 병렬 처리 제한](../../build/buildkit/configure.md#max-parallelism)을 구성한 경우 발생할 수 있습니다. |

    ### 빌드 의존성

    **Dependencies** 섹션에는 빌드 중에 사용된 이미지와 원격 리소스가 표시됩니다. 여기에 나열되는 리소스는 다음과 같습니다.

    - 빌드 중에 사용된 컨테이너 이미지
    - `ADD` Dockerfile 명령어로 포함된 Git 저장소
    - `ADD` Dockerfile 명령어로 포함된 원격 HTTPS 리소스

    ### 인수, 시크릿 및 기타 매개변수

    Info 탭의 **Configuration** 섹션에는 빌드에 전달된 매개변수가 표시됩니다.

    - 해석된 값을 포함한 빌드 인수
    - ID를 포함한 시크릿(값은 제외)
    - SSH 소켓
    - 레이블
    - [추가 컨텍스트](../../reference/cli/docker/buildx/build.md#build-context)

    ### 출력 및 아티팩트

    **Build results** 섹션에는 이미지 매니페스트 세부 정보, 증명(attestation), 빌드 트레이스를 포함하여 생성된 빌드 아티팩트의 요약이 표시됩니다.

    증명은 컨테이너 이미지에 첨부되는 메타데이터 레코드입니다. 이 메타데이터는 이미지가 어떻게 빌드되었는지, 어떤 패키지를 포함하는지 등 이미지에 관한 정보를 설명합니다. 증명에 대한 자세한 내용은 [빌드 증명](../../build/metadata/attestations/index.md)을 참고하세요.

    빌드 트레이스는 Buildx와 BuildKit의 빌드 실행 단계에 대한 정보를 담습니다. 트레이스는 OTLP와 Jaeger의 두 가지 형식으로 제공됩니다. Docker Desktop에서 작업 메뉴를 열고 원하는 형식을 선택하여 빌드 트레이스를 다운로드할 수 있습니다.

    #### Jaeger로 빌드 트레이스 검사

    Jaeger 클라이언트를 사용하면 Docker Desktop의 빌드 트레이스를 가져와 검사할 수 있습니다. 다음 단계는 Docker Desktop에서 트레이스를 내보내 [Jaeger](https://www.jaegertracing.io/)에서 보는 방법을 보여 줍니다.

    1. Jaeger UI를 시작합니다.

        ```console
        $ docker run -d --name jaeger -p "16686:16686" jaegertracing/all-in-one
        ```

    2. Docker Desktop에서 Builds 뷰를 열고 완료된 빌드를 선택합니다.

    3. **Build results** 섹션으로 이동하여 작업 메뉴를 열고 **Download as Jaeger format**을 선택합니다.

    4. 브라우저에서 <http://localhost:16686>으로 이동하여 Jaeger UI를 엽니다.

    5. **Upload** 탭을 선택하고 방금 내보낸 Jaeger 빌드 트레이스를 엽니다.

    이제 Jaeger UI를 사용하여 빌드 트레이스를 분석할 수 있습니다.

    ![Jaeger UI 스크린샷](../../../../docker/desktop/images/build-ui-jaeger-screenshot.png.webp "Jaeger UI의 빌드 트레이스 스크린샷")

### Dockerfile 소스 및 오류

성공적으로 완료된 빌드나 진행 중인 활성 빌드를 검사할 때, **Source** 탭에는 빌드를 생성하는 데 사용된 [프런트엔드](../../build/buildkit/frontend.md)가 표시됩니다.

빌드가 실패한 경우에는 **Source** 탭 대신 **Error** 탭이 표시됩니다. 오류 메시지는 Dockerfile 소스 안에 인라인으로 표시되어 실패가 발생한 위치와 이유를 알려 줍니다.

### 빌드 로그

**Logs** 탭에는 빌드 로그가 표시됩니다. 활성 빌드의 경우 로그가 실시간으로 업데이트됩니다.

클래식 UI에서는 빌드 로그의 **List view**와 **Plain-text view** 사이를 전환할 수 있습니다.

- **List view**는 모든 빌드 단계를 접을 수 있는 형식으로 표시하며,
    시간 축을 따라 로그를 탐색할 수 있는 타임라인을 제공합니다.

- **Plain-text view**는 로그를 일반 텍스트로 표시합니다.

**Copy** 버튼을 사용하면 로그의 일반 텍스트 버전을 클립보드에 복사할 수 있습니다.

### 빌드 기록

!!! important "Important"

    클래식 UI에서만 사용할 수 있습니다.

**History** 탭에는 완료된 빌드에 대한 통계 데이터가 표시됩니다.

시계열 차트는 관련 빌드의 소요 시간, 빌드 단계, 캐시 사용량의 추세를 보여 주어, 시간에 따른 빌드 작업의 패턴과 변화를 파악하는 데 도움이 됩니다. 예를 들어 빌드 소요 시간이 급격히 늘어나거나 캐시 미스가 많다면 Dockerfile을 최적화할 여지가 있다는 신호일 수 있습니다.

차트에서 관련 빌드를 선택하거나 차트 아래의 **Past builds** 목록을 사용하여 해당 빌드로 이동해 검사할 수 있습니다.

## 빌더 관리

!!! important "Important"

    클래식 UI에서만 사용할 수 있습니다.

**Settings**의 **Builder** 탭에서는 다음 작업을 할 수 있습니다.

- 활성 빌더의 상태 및 구성 검사
- 빌더 시작 및 중지
- 빌드 기록 삭제
- 빌더 추가 또는 제거(클라우드 빌더의 경우 연결 및 연결 해제)

빌더 관리에 대한 자세한 내용은 [설정 변경](../settings-and-maintenance/settings.md#builders)을 참고하세요.
