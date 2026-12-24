<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/verify-attestations-offline | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 오프라인에서 증명 검증하기

아티팩트 증명은 인터넷에 연결하지 않고도 검증할 수 있습니다.

## 사전 요구 사항

이 가이드를 시작하기 전에 빌드의 아티팩트 증명을 생성하고 있어야 합니다. [아티팩트 증명으로 빌드 출처 확립하기](use-artifact-attestations.md)를 참고하세요.

## 1단계: 증명 번들 내려받기

먼저 증명 API에서 증명 번들을 가져옵니다.

온라인 상태인 머신에서 다음 명령으로 가져올 수 있습니다.

```bash
gh attestation download PATH/TO/YOUR/BUILD/ARTIFACT-BINARY -R ORGANIZATION_NAME/REPOSITORY_NAME
```

다음은 이 명령의 출력 예입니다.

```bash
Wrote attestations to file sha256:ae57936def59bc4c75edd3a837d89bcefc6d3a5e31d55a6fa7a71624f92c3c3b.jsonl.
Any previous content has been overwritten

The trusted metadata is now available at sha256:ae57936def59bc4c75edd3a837d89bcefc6d3a5e31d55a6fa7a71624f92c3c3b.jsonl
```

## 2단계: 신뢰할 수 있는 루트 내려받기

다음으로 신뢰할 수 있는 루트에서 키 자료를 가져옵니다.

아티팩트 증명은 공개 리포지토리에는 Sigstore 퍼블릭 굿 인스턴스를, 비공개 리포지토리에는 GitHub의 Sigstore 인스턴스를 사용합니다. 명령 하나로 두 신뢰할 수 있는 루트를 모두 가져올 수 있습니다.

```bash
gh attestation trusted-root > trusted_root.jsonl
```

### 오프라인 환경에서 신뢰할 수 있는 루트 정보 업데이트하기

서명된 새 자료를 오프라인 환경으로 가져올 때마다 새 `trusted_root.jsonl` 파일을 생성하는 것이 모범 사례입니다.

`trusted_root.jsonl`의 키 자료에는 기본 제공되는 만료일이 없으므로, 신뢰할 수 있는 루트 파일을 생성하기 전에 서명된 것은 계속 성공적으로 검증됩니다. 파일을 생성한 뒤에 서명된 것은 해당 Sigstore 인스턴스가 키 자료를 교체할 때까지 검증되며, 교체는 보통 1년에 몇 차례 일어납니다. 신뢰할 수 있는 루트 파일을 마지막으로 생성한 뒤에 키 자료가 해지되었는지는 알 수 없습니다.

## 3단계: 오프라인 검증 수행하기

이제 오프라인으로 아티팩트를 검증할 준비가 되었습니다.

오프라인 환경으로 다음을 가져와야 합니다.

- GitHub CLI
- 아티팩트
- 번들 파일
- 신뢰할 수 있는 루트 파일

그런 다음 다음 명령으로 오프라인 검증을 수행할 수 있습니다.

```bash
gh attestation verify PATH/TO/YOUR/BUILD/ARTIFACT-BINARY -R ORGANIZATION_NAME/REPOSITORY_NAME --bundle sha256:ae57936def59bc4c75edd3a837d89bcefc6d3a5e31d55a6fa7a71624f92c3c3b.jsonl --custom-trusted-root trusted_root.jsonl
```

### 오프라인 환경에서 리포지토리 확인하기

오프라인으로 검증할 때 `gh attestation verify`는 `-R` 값을 증명의 서명 인증서에 기록된 리포지토리 및 소유자 이름하고만 비교합니다. 이 이름은 증명이 만들어졌을 때 리포지토리와 소유자가 가지고 있던 이름입니다. 이 명령은 그 뒤에 리포지토리나 소유자의 이름이 바뀌었는지, 다른 리포지토리나 소유자가 지금 그 이름을 사용하고 있는지 감지할 수 없습니다.

증명이 현재 그 이름을 가진 리포지토리에서 온 것인지 확인하려면 1단계에 설명된 대로 증명 API에서 번들을 내려받으세요. 증명 API는 해당 리포지토리의 증명만 반환합니다.

서명 인증서에는 리포지토리의 ID도 기록됩니다. 리포지토리는 이름이 바뀌어도 ID를 유지하며, 예전 이름을 차지한 새 리포지토리는 다른 ID를 받습니다. 아티팩트와 함께 게시된 번들처럼 다른 출처의 번들을 검증한다면 이 ID를 예상하는 리포지토리의 ID와 비교하세요.

1. 온라인 상태인 머신에서, 아티팩트의 출처로 예상하는 리포지토리의 ID를 가져옵니다.

    ```bash
    gh api repos/ORGANIZATION_NAME/REPOSITORY_NAME --jq .id
    ```

1. 오프라인 환경에서, 검증 명령에 `--format json`과 `--jq` 플래그를 추가해 검증된 각 증명의 리포지토리 ID를 출력합니다.

    `-R`에서는 `ORGANIZATION_NAME/REPOSITORY_NAME`을 서명 인증서에 기록된 소유자 및 리포지토리 이름으로 바꿉니다. 리포지토리나 소유자의 이름이 바뀌었다면, 이 이름은 API 조회에 사용한 현재 이름과 다릅니다.

    ```bash
    gh attestation verify PATH/TO/YOUR/BUILD/ARTIFACT-BINARY \
      -R ORGANIZATION_NAME/REPOSITORY_NAME \
      --bundle PATH/TO/YOUR/BUNDLE.jsonl \
      --custom-trusted-root trusted_root.jsonl \
      --format json \
      --jq '.[].verificationResult.signature.certificate.sourceRepositoryIdentifier'
    ```

1. 출력의 각 ID가 첫 번째 단계의 ID와 일치하는지 확인합니다. ID가 일치하지 않는 증명은 같은 이름을 사용한 다른 리포지토리가 만든 것이므로 신뢰하지 마세요.
