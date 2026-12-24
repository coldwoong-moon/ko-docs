<!-- 원문: https://docs.docker.com/build/ci/github-actions/reproducible-builds/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 재현 가능한 빌드 만들기

`SOURCE_DATE_EPOCH`는 빌드 도구가 재현 가능한 출력을 만들도록 지시하는 [표준화된 환경 변수][source_date_epoch]입니다. 빌드에 이 환경 변수를 설정하면 이미지 인덱스, 구성, 파일 메타데이터의 타임스탬프가 지정한 Unix 시간을 반영합니다.

[source_date_epoch]: <https://reproducible-builds.org/docs/source-date-epoch/>

Docker GitHub Builder에서는 `SOURCE_DATE_EPOCH`를 빌드 인수로 전달합니다. 개별 액션에서는 빌드 단계의 기본 제공 `env` 속성을 사용합니다.

## Unix 에포크 타임스탬프

다음 예는 `SOURCE_DATE_EPOCH` 변수를 Unix 에포크인 0으로 설정합니다.

### GitHub Builder로 에포크 설정하기 {#set-the-epoch-with-builder}

[Build 워크플로](build-workflow.md)로 고정된 에포크를 전달합니다.

```yaml
name: ci

on:
  push:

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read
      id-token: write
    with:
      output: image
      build-args: |
        SOURCE_DATE_EPOCH=0
      meta-images: user/app
```

[Bake 워크플로](bake-workflow.md)에서는 `set` 입력을 사용해 `*.args.SOURCE_DATE_EPOCH=0`을 설정합니다.

### 개별 액션으로 에포크 설정하기

=== "`docker/build-push-action`"

    ```yaml
    name: ci

    on:
      push:

    jobs:
      docker:
        runs-on: ubuntu-latest
        steps:
          - name: Set up Docker Buildx
            uses: docker/setup-buildx-action@v4

          - name: Build
            uses: docker/build-push-action@v7
            with:
              tags: user/app:latest
            env:
              SOURCE_DATE_EPOCH: 0
    ```

=== "`docker/bake-action`"

    ```yaml
    name: ci

    on:
      push:

    jobs:
      docker:
        runs-on: ubuntu-latest
        steps:
          - name: Set up Docker Buildx
            uses: docker/setup-buildx-action@v4

          - name: Build
            uses: docker/bake-action@v7
            env:
              SOURCE_DATE_EPOCH: 0
    ```

## Git 커밋 타임스탬프

다음 개별 액션 예는 `SOURCE_DATE_EPOCH`를 Git 커밋 타임스탬프로 설정합니다. 타임스탬프 생성이 워크플로 단계에 의존한다면 호출자에서 생성하세요. 재사용 가능한 워크플로 호출은 같은 작업의 앞 단계를 참조할 수 없습니다.

=== "`docker/build-push-action`"

    ```yaml
    name: ci

    on:
      push:

    jobs:
      docker:
        runs-on: ubuntu-latest
        steps:
          - name: Set up Docker Buildx
            uses: docker/setup-buildx-action@v4

          - name: Get Git commit timestamps
            run: echo "TIMESTAMP=$(git log -1 --pretty=%ct)" >> $GITHUB_ENV

          - name: Build
            uses: docker/build-push-action@v7
            with:
              tags: user/app:latest
            env:
              SOURCE_DATE_EPOCH: ${{ env.TIMESTAMP }}
    ```

=== "`docker/bake-action`"

    ```yaml
    name: ci

    on:
      push:

    jobs:
      docker:
        runs-on: ubuntu-latest
        steps:
          - name: Set up Docker Buildx
            uses: docker/setup-buildx-action@v4

          - name: Get Git commit timestamps
            run: echo "TIMESTAMP=$(git log -1 --pretty=%ct)" >> $GITHUB_ENV

          - name: Build
            uses: docker/bake-action@v7
            env:
              SOURCE_DATE_EPOCH: ${{ env.TIMESTAMP }}
    ```

## Git 컨텍스트에서 타임스탬프 도출하기

별도의 셸 단계 없이 Git 컨텍스트의 커밋 타임스탬프를 사용하려면 `SOURCE_DATE_EPOCH=context`를 설정합니다.

```yaml
- name: Build
  uses: docker/build-push-action@v7
  with:
    tags: user/app:latest
    build-args: |
      SOURCE_DATE_EPOCH=context
```

이 예는 액션의 기본 Git 컨텍스트를 사용합니다. 체크아웃한 저장소를 `context: .`로 전달한다면 대신 명시적인 타임스탬프를 사용하세요. 다른 컨텍스트 유형은 [빌드 컨텍스트에서 타임스탬프 도출하기](../../building/reproducible-builds.md#derive-the-timestamp-from-the-build-context)를 참고하거나, [Dockerfile에 기본값](../../building/reproducible-builds.md#define-a-default-in-the-dockerfile)을 정의하세요.

## 추가 정보

BuildKit의 `SOURCE_DATE_EPOCH` 지원에 대한 자세한 내용은 [BuildKit 문서](https://github.com/moby/buildkit/blob/master/docs/build-repro.md#source_date_epoch)를 참고하세요.
