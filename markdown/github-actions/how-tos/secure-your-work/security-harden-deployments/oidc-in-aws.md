<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Amazon Web Services에서 OpenID Connect 구성하기

워크플로 안에서 OpenID Connect를 사용해 Amazon Web Services에 인증합니다.

## 개요

OpenID Connect(OIDC)를 사용하면 AWS 자격 증명을 수명이 긴 GitHub 시크릿으로 저장하지 않고도 GitHub Actions 워크플로가 Amazon Web Services(AWS)의 리소스에 접근할 수 있습니다.

이 가이드에서는 GitHub의 OIDC를 페더레이션 ID로 신뢰하도록 AWS를 구성하는 방법을 설명하고, 토큰을 사용해 AWS에 인증하고 리소스에 접근하는 [`aws-actions/configure-aws-credentials`](https://github.com/aws-actions/configure-aws-credentials)의 워크플로 예제를 제공합니다.

!!! note "Note"

    AWS에서는 OIDC의 사용자 지정 클레임이 지원되지 않습니다.

## 사전 요구 사항

- GitHub가 OpenID Connect(OIDC)를 사용하는 방식의 기본 개념과 그 아키텍처 및 이점을 알아보려면 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

- 계속하기 전에 액세스 토큰이 예측 가능한 방식으로만 할당되도록 보안 전략을 계획해야 합니다. 클라우드 제공업체가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스의 액세스 토큰을 요청할 수 없도록 조건을 하나 이상 **반드시** 정의해야 합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책으로 GitHub Actions 워크플로만 승인하려 하고 클라우드 제공업체가 `event_name`에 대한 조건을 지원한다면, 워크플로에서 예상되는 이벤트 이름만 허용하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

## AWS에 ID 제공업체 추가하기

GitHub OIDC 제공업체를 IAM에 추가하려면 [AWS 문서](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html)를 참고하세요.

- 제공업체 URL에는 `https://token.actions.githubusercontent.com`을 사용합니다.
- "Audience"에는 [공식 액션](https://github.com/aws-actions/configure-aws-credentials)을 사용하는 경우 `sts.amazonaws.com`을 사용합니다.

### 역할과 신뢰 정책 구성하기

IAM에서 역할과 신뢰를 구성하려면 AWS 문서 [Configure AWS Credentials for GitHub Actions](https://github.com/aws-actions/configure-aws-credentials#configure-aws-credentials-for-github-actions)와 [Configuring a role for GitHub OIDC identity provider](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html#idp_oidc_Create_GitHub)를 참고하세요.

!!! note "Note"

    AWS Identity and Access Management(IAM)는 GitHub의 OIDC ID 제공업체(IdP)를 신뢰하는 모든 역할의 신뢰 정책에서 IAM 조건 키 `token.actions.githubusercontent.com:sub`를 평가할 것을 권장합니다. 역할 신뢰 정책에서 이 조건 키를 평가하면 어떤 GitHub 액션이 그 역할을 맡을 수 있는지가 제한됩니다.

신뢰 정책을 편집해 검증 조건에 `sub` 필드를 추가합니다. 예를 들면 다음과 같습니다.

```json
"Condition": {
  "StringEquals": {
    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub": "repo:octo-org/octo-repo:ref:refs/heads/octo-branch"
  }
}
```

2026년 7월 15일 이후에 만들어졌거나 변경 불가능한 subject 클레임을 사용하도록 선택한 리포지토리의 경우, `sub` 클레임에 변경 불가능한 소유자 및 리포지토리 ID가 포함됩니다(GitHub Enterprise Server에서는 사용할 수 없음). 신뢰 정책이 리포지토리가 사용하는 형식과 일치하는지 확인하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#immutable-subject-claims)를 참고하세요.

```json
"Condition": {
  "StringEquals": {
    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub": "repo:octo-org@123456/octo-repo@456789:ref:refs/heads/octo-branch"
  }
}
```

환경이 있는 워크플로를 사용한다면 `sub` 필드는 환경 이름을 참조해야 합니다. 형식은 `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME`입니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#filtering-for-a-specific-environment)를 참고하세요.

!!! note "Note"

    워크플로나 OIDC 정책에서 환경을 사용할 때는 추가 보안을 위해 환경에 보호 규칙을 추가하는 것을 권장합니다. 예를 들어 환경에 배포 규칙을 구성해 어떤 브랜치와 태그가 환경에 배포하거나 환경 시크릿에 접근할 수 있는지 제한할 수 있습니다. 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

```json
"Condition": {
  "StringEquals": {
    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub": "repo:octo-org/octo-repo:environment:prod"
  }
}
```

다음 예제에서는 와일드카드 연산자(`*`)와 함께 `StringLike`를 사용해 `octo-org/octo-repo` 조직 및 리포지토리의 모든 브랜치, 풀 리퀘스트 병합 브랜치, 환경이 AWS에서 역할을 맡을 수 있게 합니다.

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "Federated": "arn:aws:iam::123456123456:oidc-provider/token.actions.githubusercontent.com"
            },
            "Action": "sts:AssumeRoleWithWebIdentity",
            "Condition": {
                "StringLike": {
                    "token.actions.githubusercontent.com:sub": "repo:octo-org/octo-repo:*"
                },
                "StringEquals": {
                    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
                }
            }
        }
    ]
}
```

## GitHub Actions 워크플로 업데이트하기

OIDC를 사용하도록 워크플로를 업데이트하려면 YAML에서 두 가지를 변경해야 합니다.

1. 토큰에 대한 권한 설정을 추가합니다.
1. [`aws-actions/configure-aws-credentials`](https://github.com/aws-actions/configure-aws-credentials) 액션을 사용해 OIDC 토큰(JWT)을 클라우드 액세스 토큰으로 교환합니다.

### 권한 설정 추가하기

GitHub의 OIDC 제공업체가 실행마다 JSON 웹 토큰을 만들 수 있게 하려면 작업 또는 워크플로 실행에 [`id-token: write`](../../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)가 포함된 `permissions` 설정이 필요합니다.

!!! note "Note"

    워크플로의 권한에서 `id-token: write`를 설정해도 워크플로에 리소스를 수정하거나 쓸 권한이 주어지지는 않습니다. 워크플로가 액션이나 단계에 사용할 OIDC 토큰을 요청하고(가져오고) 사용할(설정할) 수 있게 할 뿐입니다. 그런 다음 이 토큰은 수명이 짧은 액세스 토큰을 사용해 외부 서비스에 인증하는 데 사용됩니다.

필요한 권한, 구성 예제, 고급 시나리오에 대한 자세한 정보는 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#workflow-permissions-for-the-requesting-the-oidc-token)를 참고하세요.

### 액세스 토큰 요청하기

`aws-actions/configure-aws-credentials` 액션은 GitHub OIDC 제공업체에서 JWT를 받은 다음 AWS에 액세스 토큰을 요청합니다. 자세한 내용은 AWS [문서](https://github.com/aws-actions/configure-aws-credentials)를 참고하세요.

- `BUCKET-NAME`: S3 버킷의 이름으로 바꿉니다.
- `AWS-REGION`: AWS 리전의 이름으로 바꿉니다.
- `ROLE-TO-ASSUME`: AWS 역할로 바꿉니다. 예: `arn:aws:iam::1234567890:role/example-role`

```yaml
# Sample workflow to access AWS resources when workflow is tied to branch
# The workflow creates a static website using Amazon S3
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
name: AWS example workflow
on:
  push
env:
  BUCKET_NAME : "BUCKET-NAME"
  AWS_REGION : "AWS-REGION"
# permission can be added at job level or workflow level
permissions:
  id-token: write   # This is required for requesting the JWT
  contents: read    # This is required for actions/checkout
jobs:
  S3PackageUpload:
    runs-on: ubuntu-latest
    steps:
      - name: Git clone the repository
        uses: actions/checkout@v6
      - name: configure aws credentials
        uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196c26e071d42e0343502
        with:
          role-to-assume: ROLE-TO-ASSUME
          role-session-name: samplerolesession
          aws-region: ${{ env.AWS_REGION }}
      # Upload a file to AWS s3
      - name: Copy index.html to s3
        run: |
          aws s3 cp ./index.html s3://${{ env.BUCKET_NAME }}/
```

## 더 읽을거리

- [재사용 가능한 워크플로에서 OpenID Connect 사용하기](oidc-with-reusable-workflows.md)
- [자체 호스팅 러너 레퍼런스](../../../reference/runners/self-hosted-runners.md)
