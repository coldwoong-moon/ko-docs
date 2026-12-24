<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 아티팩트 증명으로 빌드 출처 확립하기

아티팩트 증명을 사용하면 소프트웨어가 어디에서 어떻게 빌드되었는지를 확립해 빌드의 공급망 보안을 강화할 수 있습니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    아티팩트 증명은 현재의 모든 GitHub 요금제의 리포지토리에서 사용할 수 있습니다. Bronze, Silver, Gold 같은 레거시 요금제에서는 사용할 수 없습니다. GitHub Free, GitHub Pro, GitHub Team 요금제에서는 공개 리포지토리에서만 아티팩트 증명을 사용할 수 있습니다. 비공개 또는 내부 리포지토리에서 아티팩트 증명을 사용하려면 GitHub Enterprise Cloud 요금제를 사용해야 합니다.

## 사전 요구 사항

아티팩트 증명을 생성하기 전에 아티팩트 증명이 무엇이고 언제 사용해야 하는지 이해해야 합니다. [아티팩트 증명](../../../concepts/security/artifact-attestations.md)을 참고하세요.

## 빌드의 아티팩트 증명 생성하기

GitHub Actions를 사용해 바이너리나 컨테이너 이미지 같은 아티팩트의 빌드 출처를 확립하는 아티팩트 증명을 생성할 수 있습니다.

아티팩트 증명을 생성하려면 다음을 수행해야 합니다.

- 워크플로에 적절한 권한이 구성되어 있는지 확인합니다.
- [`attest` 액션](https://github.com/actions/attest)을 사용하는 단계를 워크플로에 포함합니다.

업데이트한 워크플로를 실행하면 아티팩트를 빌드하고 빌드 출처를 확립하는 아티팩트 증명을 생성합니다. 증명은 리포지토리의 **Actions** 탭에서 볼 수 있습니다. 자세한 내용은 [`attest`](https://github.com/actions/attest) 리포지토리를 참고하세요.

### 바이너리의 빌드 출처 생성하기

1. 증명하려는 바이너리를 빌드하는 워크플로에 다음 권한을 추가합니다.

    ```yaml
    permissions:
      id-token: write
      contents: read
      attestations: write
    ```

1. 바이너리가 빌드되는 단계 뒤에 다음 단계를 추가합니다.

    ```yaml
    - name: Generate artifact attestation
      uses: actions/attest@v4
      with:
        subject-path: 'PATH/TO/ARTIFACT'
    ```

    `subject-path` 매개변수의 값은 증명하려는 바이너리의 경로로 설정해야 합니다.

### 컨테이너 이미지의 빌드 출처 생성하기

1. 증명하려는 컨테이너 이미지를 빌드하는 워크플로에 다음 권한을 추가합니다.

    ```yaml
    permissions:
      id-token: write
      contents: read
      attestations: write
      packages: write
    ```

1. 이미지가 빌드되는 단계 뒤에 다음 단계를 추가합니다.

    ```yaml
    - name: Generate artifact attestation
      uses: actions/attest@v4
      with:
        subject-name: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
        subject-digest: 'sha256:fedcba0...'
        push-to-registry: true
    ```

    `subject-name` 매개변수의 값에는 정규화된 전체 이미지 이름을 지정해야 합니다. 예를 들면 `ghcr.io/user/app`이나 `acme.azurecr.io/user/app`입니다. 이미지 이름에 태그를 포함하지 마세요.

    `subject-digest` 매개변수의 값은 증명 대상의 SHA256 다이제스트로, `sha256:HEX_DIGEST` 형식으로 설정해야 합니다. 워크플로에서 `docker/build-push-action`을 사용한다면 해당 단계의 [`digest`](https://github.com/docker/build-push-action?tab=readme-ov-file#outputs) 출력을 사용해 값을 제공할 수 있습니다. 출력 사용에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idoutputs)을 참고하세요.

## 소프트웨어 자재 명세서(SBOM)의 증명 생성하기

워크플로 아티팩트에 대해 서명된 SBOM 증명을 생성할 수 있습니다.

SBOM의 증명을 생성하려면 다음을 수행해야 합니다.

- 워크플로에 적절한 권한이 구성되어 있는지 확인합니다.
- 아티팩트의 SBOM을 만듭니다. 자세한 내용은 GitHub Marketplace의 [`anchore-sbom-action`](https://github.com/marketplace/actions/anchore-sbom-action)을 참고하세요.
- `sbom-path` 입력과 함께 [`attest` 액션](https://github.com/actions/attest)을 사용하는 단계를 워크플로에 포함합니다.

업데이트한 워크플로를 실행하면 아티팩트를 빌드하고 SBOM 증명을 생성합니다. 증명은 리포지토리의 **Actions** 탭에서 볼 수 있습니다. 자세한 내용은 [`attest`](https://github.com/actions/attest) 리포지토리를 참고하세요.

### 바이너리의 SBOM 증명 생성하기

1. 증명하려는 바이너리를 빌드하는 워크플로에 다음 권한을 추가합니다.

    ```yaml
    permissions:
      id-token: write
      contents: read
      attestations: write
    ```

1. 바이너리가 빌드되는 단계 뒤에 다음 단계를 추가합니다.

    ```yaml
    - name: Generate SBOM attestation
      uses: actions/attest@v4
      with:
        subject-path: 'PATH/TO/ARTIFACT'
        sbom-path: 'PATH/TO/SBOM'
    ```

    `subject-path` 매개변수의 값은 SBOM이 설명하는 바이너리의 경로로 설정해야 합니다. `sbom-path` 매개변수의 값은 생성한 SBOM 파일의 경로로 설정해야 합니다.

### 컨테이너 이미지의 SBOM 증명 생성하기

1. 증명하려는 컨테이너 이미지를 빌드하는 워크플로에 다음 권한을 추가합니다.

    ```yaml
    permissions:
      id-token: write
      contents: read
      attestations: write
      packages: write
    ```

1. 이미지가 빌드되는 단계 뒤에 다음 단계를 추가합니다.

    ```yaml
    - name: Generate SBOM attestation
      uses: actions/attest@v4
      with:
        subject-name: ${{ env.REGISTRY }}/PATH/TO/IMAGE
        subject-digest: 'sha256:fedcba0...'
        sbom-path: 'sbom.json'
        push-to-registry: true
    ```

    `subject-name` 매개변수의 값에는 정규화된 전체 이미지 이름을 지정해야 합니다. 예를 들면 `ghcr.io/user/app`이나 `acme.azurecr.io/user/app`입니다. 이미지 이름에 태그를 포함하지 마세요.

    `subject-digest` 매개변수의 값은 증명 대상의 SHA256 다이제스트로, `sha256:HEX_DIGEST` 형식으로 설정해야 합니다. 워크플로에서 `docker/build-push-action`을 사용한다면 해당 단계의 [`digest`](https://github.com/docker/build-push-action?tab=readme-ov-file#outputs) 출력을 사용해 값을 제공할 수 있습니다. 출력 사용에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idoutputs)을 참고하세요.

    `sbom-path` 매개변수의 값은 증명하려는 JSON 형식 SBOM 파일의 경로로 설정해야 합니다.

## 연결된 아티팩트 페이지에 아티팩트 업로드하기

증명된 자산을 조직의 연결된 아티팩트 페이지에 업로드하는 것을 권장합니다. 이 페이지에는 아티팩트의 빌드 기록, 배포 기록, 저장소 세부 정보가 표시됩니다. 이 데이터를 사용해 보안 경고의 우선순위를 정하거나, 취약한 아티팩트를 담당 팀, 소스 코드, 빌드 실행과 빠르게 연결할 수 있습니다. 자세한 내용은 [연결된 아티팩트 소개](https://docs.github.com/en/code-security/concepts/supply-chain-security/linked-artifacts)를 참고하세요.

[attest](https://github.com/actions/attest) 액션은 다음 두 조건을 모두 만족하면 연결된 아티팩트 페이지에 저장소 기록을 자동으로 만듭니다.

- `push-to-registry` 옵션이 `true`로 설정되어 있습니다.
- 액션이 포함된 워크플로에 `artifact-metadata: write` 권한이 있습니다.

워크플로 예제는 [연결된 아티팩트 페이지에 스토리지 및 배포 데이터 업로드하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/establish-provenance-and-integrity/upload-linked-artifacts#generating-an-attestation)를 참고하세요.

## GitHub CLI로 아티팩트 증명 검증하기

GitHub CLI를 사용해 바이너리와 컨테이너 이미지의 아티팩트 증명을 검증하고 SBOM 증명을 검증할 수 있습니다. 자세한 내용은 GitHub CLI 매뉴얼의 [`attestation`](https://cli.github.com/manual/gh_attestation) 섹션을 참고하세요.

!!! note "Note"

    이 명령들은 온라인 환경에 있다고 가정합니다. 오프라인 환경이나 에어갭 환경에 있다면 [오프라인에서 증명 검증하기](verify-attestations-offline.md)를 참고하세요.

### 바이너리의 아티팩트 증명 검증하기

**바이너리**의 아티팩트 증명을 검증하려면 다음 GitHub CLI 명령을 사용합니다.

```bash
gh attestation verify PATH/TO/YOUR/BUILD/ARTIFACT-BINARY -R ORGANIZATION_NAME/REPOSITORY_NAME
```

### 컨테이너 이미지의 아티팩트 증명 검증하기

**컨테이너 이미지**의 아티팩트 증명을 검증하려면 바이너리의 경로 대신 `oci://` 접두사를 붙인 이미지의 FQDN을 제공해야 합니다. 다음 GitHub CLI 명령을 사용할 수 있습니다.

```bash
docker login ghcr.io

gh attestation verify oci://ghcr.io/ORGANIZATION_NAME/IMAGE_NAME:test -R ORGANIZATION_NAME/REPOSITORY_NAME
```

### SBOM의 증명 검증하기

SBOM 증명을 검증하려면 기본값이 아닌 프레디케이트를 참조하도록 `--predicate-type` 플래그를 제공해야 합니다. 자세한 내용은 `in-toto/attestation` 리포지토리의 [검증된 프레디케이트](https://github.com/in-toto/attestation/tree/main/spec/predicates#vetted-predicates)를 참고하세요.

예를 들어 [`attest` 액션](https://github.com/actions/attest)은 현재 SPDX 또는 CycloneDX SBOM 프레디케이트를 지원합니다. SPDX 형식의 SBOM 증명을 검증하려면 다음 GitHub CLI 명령을 사용할 수 있습니다.

```bash
gh attestation verify PATH/TO/YOUR/BUILD/ARTIFACT-BINARY \
  -R ORGANIZATION_NAME/REPOSITORY_NAME \
  --predicate-type https://spdx.dev/Document/v2.3
```

증명에 대한 더 많은 정보를 보려면 `--format json` 플래그를 사용합니다. 이는 SBOM 증명을 검토할 때 특히 유용합니다.

```bash
gh attestation verify PATH/TO/YOUR/BUILD/ARTIFACT-BINARY \
  -R ORGANIZATION_NAME/REPOSITORY_NAME \
  --predicate-type https://spdx.dev/Document/v2.3 \
  --format json \
  --jq '.[].verificationResult.statement.predicate'
```

## 다음 단계

증명을 의미 있고 관리하기 쉽게 유지하려면 더 이상 필요하지 않은 증명을 삭제해야 합니다. [아티팩트 증명의 수명 주기 관리하기](manage-attestations.md)를 참고하세요.

릴리스 증명을 생성해 사용자가 릴리스의 무결성과 출처를 검증하도록 도울 수도 있습니다. 자세한 내용은 [변경 불가능한 릴리스](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases)를 참고하세요.
