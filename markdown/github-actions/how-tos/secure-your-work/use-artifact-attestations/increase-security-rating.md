<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/increase-security-rating | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 아티팩트 증명과 재사용 가능한 워크플로로 SLSA v1 Build Level 3 달성하기

재사용 가능한 워크플로와 아티팩트 증명으로 소프트웨어를 빌드하면 공급망 보안을 간소화하고 SLSA v1.0 Build Level 3를 달성하는 데 도움이 됩니다.

## 사전 요구 사항

이 가이드를 시작하기 전에 다음 내용을 알고 있어야 합니다.

- 아티팩트 증명의 용도와 보안상의 이점. [아티팩트 증명](../../../concepts/security/artifact-attestations.md)을 참고하세요.
- 아티팩트 증명 생성하기. [아티팩트 증명으로 빌드 출처 확립하기](use-artifact-attestations.md)를 참고하세요.
- 재사용 가능한 워크플로 작성 및 사용하기. [워크플로 재사용하기](../../reuse-automations/reuse-workflows.md)를 참고하세요.

## 1단계: 빌드 구성하기

먼저 아티팩트 증명과 재사용 가능한 워크플로를 모두 사용해 빌드해야 합니다.

### 재사용 가능한 워크플로로 빌드하기

아직 재사용 가능한 워크플로를 사용해 소프트웨어를 빌드하고 있지 않다면, 빌드 단계를 재사용 가능한 워크플로로 옮겨야 합니다.

### 아티팩트 증명과 함께 빌드하기

소프트웨어를 빌드하는 데 사용하는 재사용 가능한 워크플로는 빌드 출처를 확립하기 위해 아티팩트 증명도 생성해야 합니다.

재사용 가능한 워크플로를 사용해 아티팩트 증명을 생성할 때는 호출하는 워크플로와 재사용 가능한 워크플로 모두에 다음 권한이 있어야 합니다.

```yaml
permissions:
  attestations: write
  contents: read
  id-token: write
```

컨테이너 이미지를 빌드한다면 `packages: write` 권한도 포함해야 합니다.

## 2단계: 재사용 가능한 워크플로로 만든 아티팩트 증명 검증하기

빌드와 함께 생성된 아티팩트 증명을 검증하려면 GitHub CLI의 [`gh attestation verify`](https://cli.github.com/manual/gh_attestation_verify)를 사용할 수 있습니다.

`gh attestation verify` 명령은 `--owner` 또는 `--repo` 플래그와 함께 사용해야 합니다. 이 플래그들은 두 가지 역할을 합니다.

- 증명을 어디에서 가져올지 `gh attestation verify`에 알려 줍니다. 이는 항상 호출하는 워크플로입니다.
- 서명한 워크플로가 어디에서 왔는지 `gh attestation verify`에 알려 줍니다. 이는 항상 [`attest` 액션](https://github.com/actions/attest)을 사용하는 워크플로이며, 재사용 가능한 워크플로일 수 있습니다.

`gh attestation verify` 명령에는 선택적 플래그를 사용할 수 있습니다.

- 재사용 가능한 워크플로가 호출하는 워크플로와 같은 리포지토리에 있지 않다면 `--signer-repo` 플래그를 사용해 재사용 가능한 워크플로가 들어 있는 리포지토리를 지정합니다.
- 아티팩트 증명이 특정 워크플로로 서명되도록 요구하려면 `--signer-workflow` 플래그를 사용해 사용해야 하는 워크플로 파일을 지정합니다.

예를 들어 호출하는 워크플로가 `ORGANIZATION_NAME/REPOSITORY_NAME/.github/workflows/calling.yml`이고 `REUSABLE_ORGANIZATION_NAME/REUSABLE_REPOSITORY_NAME/.github/workflows/reusable.yml`을 사용한다면 다음과 같이 할 수 있습니다.

```bash
gh attestation verify -o ORGANIZATION_NAME --signer-repo REUSABLE_ORGANIZATION_NAME/REUSABLE_REPOSITORY_NAME PATH/TO/YOUR/BUILD/ARTIFACT-BINARY
```

정확한 워크플로를 지정하려면 다음과 같이 합니다.

```bash
gh attestation verify -o ORGANIZATION_NAME --signer-workflow REUSABLE_ORGANIZATION_NAME/REUSABLE_REPOSITORY_NAME/.github/workflows/reusable.yml PATH/TO/YOUR/BUILD/ARTIFACT-BINARY
```
