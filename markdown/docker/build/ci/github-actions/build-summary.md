<!-- 원문: https://docs.docker.com/build/ci/github-actions/build-summary/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions 빌드 요약

이미지를 빌드하고 푸시하는 Docker의 GitHub Actions는 빌드의 실행 과정과 사용된 자료를 간추린 작업 요약을 생성합니다.

- 사용한 Dockerfile, 빌드 소요 시간, 캐시 활용률을 보여 주는 요약
- 빌드 인수, 태그, 레이블, 빌드 컨텍스트 같은 빌드 입력
- [Bake](../../bake/index.md)를 사용한 빌드의 경우 빌드의 전체 Bake 정의

![GitHub Actions 빌드 요약](../../../../../docker/build/ci/images/gha_build_summary.png.webp)

다음 버전의 [Build and push Docker images](https://github.com/marketplace/actions/build-and-push-docker-images) 또는 [Docker Buildx Bake](https://github.com/marketplace/actions/docker-buildx-bake) GitHub Actions를 사용하면 Docker 빌드의 작업 요약이 자동으로 표시됩니다.

- `docker/build-push-action@v7`
- `docker/bake-action@v7`

작업 요약을 보려면 작업이 끝난 뒤 GitHub에서 해당 작업의 상세 페이지를 엽니다. 요약은 실패한 빌드와 성공한 빌드 모두에서 볼 수 있습니다. 빌드가 실패하면 요약에 빌드 실패의 원인이 된 오류 메시지도 표시됩니다.

![빌드 요약 오류 메시지](../../../../../docker/build/ci/images/build_summary_error.png)

## 빌드 레코드를 Docker Desktop으로 가져오기

작업 요약에는 해당 실행의 빌드 레코드 아카이브를 내려받는 링크가 있습니다. 빌드 레코드 아카이브는 빌드(또는 `docker/bake-action`으로 여러 타깃을 빌드한다면 빌드들)에 대한 세부 정보가 들어 있는 ZIP 파일입니다. 이 빌드 레코드 아카이브를 Docker Desktop으로 가져오면 [Docker Desktop **Builds** 뷰](https://docs.docker.com/desktop/use-desktop/builds/)의 강력한 그래픽 인터페이스로 빌드 성능을 더 자세히 분석할 수 있습니다.

빌드 레코드 아카이브를 Docker Desktop으로 가져오려면 다음과 같이 합니다.

1. [Docker Desktop](https://docs.docker.com/get-docker/)을 내려받아 설치합니다.

2. GitHub Actions의 작업 요약에서 빌드 레코드 아카이브를 내려받습니다.

3. Docker Desktop에서 **Builds** 뷰를 엽니다.

4. **Import build** 버튼을 선택한 다음, 내려받은 작업 요약의 `.zip` 아카이브를 찾습니다. 또는 빌드 가져오기 대화 상자를 연 뒤 빌드 레코드 아카이브 ZIP 파일을 Docker Desktop 창으로 끌어다 놓을 수도 있습니다.

5. **Import**를 선택해 빌드 레코드를 추가합니다.

몇 초 뒤 GitHub Actions 실행의 빌드가 Builds 뷰의 **Completed builds** 탭에 나타납니다. 빌드를 검사하고 모든 입력, 결과, 빌드 단계, 캐시 활용률을 자세히 보려면 목록에서 항목을 선택하세요.

## 작업 요약 비활성화하기

작업 요약을 비활성화하려면 빌드 단계의 YAML 구성에서 `DOCKER_BUILD_SUMMARY` 환경 변수를 설정합니다.

```yaml hl_lines="4"
      - name: Build
        uses: docker/build-push-action@v7
        env:
          DOCKER_BUILD_SUMMARY: false
        with:
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
```

## 빌드 레코드 업로드 비활성화하기

빌드 레코드 아카이브를 GitHub에 업로드하지 않으려면 빌드 단계의 YAML 구성에서 `DOCKER_BUILD_RECORD_UPLOAD` 환경 변수를 설정합니다.

```yaml hl_lines="4"
      - name: Build
        uses: docker/build-push-action@v7
        env:
          DOCKER_BUILD_RECORD_UPLOAD: false
        with:
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
```

이렇게 구성하면 빌드 요약은 여전히 생성되지만, 빌드 레코드 아카이브를 내려받는 링크는 들어 있지 않습니다.

## 제한 사항

빌드 요약은 현재 다음 경우에 지원되지 않습니다.

- GitHub Enterprise Server에서 호스팅하는 저장소. 요약은 GitHub.com에서 호스팅하는 저장소에서만 볼 수 있습니다.
