<!-- 원문: https://docs.langchain.com/langsmith/self-host-terraform-aws-troubleshooting | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS Terraform 문제 해결

LangChain Terraform 모듈로 AWS EKS에 배포한 셀프 호스팅 LangSmith의 일반적인 문제, 해결 방법, 진단 명령입니다.

이 페이지는 [AWS Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/aws)로 프로비저닝한 LangSmith 배포의 일반적인 문제, 해결 방법, 진단 명령을 설명합니다.

!!! tip

    업그레이드하기 전에 [LangSmith 셀프 호스팅 변경 로그](https://docs.langchain.com/langsmith/self-hosted-changelog)에서 호환되지 않는 변경 사항과 필수 변수 업데이트를 검토하세요. `kubectl` 명령을 실행하기 전에 `modules/aws/`에서 `source infra/scripts/set-kubeconfig.sh`를 실행하거나 `aws eks update-kubeconfig --region <region> --name <cluster-name>`을 실행하세요.

이 페이지에서 사용하는 `kubectl`, `helm`, `aws` 호출을 복사해 붙여넣을 수 있는 참고 자료는 [진단 명령](#diagnostic-commands)으로 이동하세요.

## 자동 진단

개별 명령을 실행하기 전에 번들로 제공되는 스크립트를 사용해 보세요.

```bash
# Deployment status across all layers + next-step guidance
make status

# SSM parameter validation
./infra/scripts/manage-ssm.sh validate
```

## 알려진 문제

### EKS 노드 그룹 생성 실패: CREATE_FAILED

**증상**

```
Error: waiting for EKS Node Group creation: unexpected state 'CREATE_FAILED'
```

**원인:** 노드 그룹 생성이 시작될 때 EKS 컨트롤 플레인이 아직 완전히 활성화되지 않았습니다. 중단된 적용 후에 흔히 발생합니다.

**해결 방법**

```bash
aws eks wait cluster-active --name <cluster-name> --region <region>

aws eks describe-nodegroup \
  --cluster-name <cluster-name> \
  --nodegroup-name <nodegroup-name> \
  --region <region> \
  --query "nodegroup.health"

make apply
```

### kubectl 실패: "You must be logged in to the server"

**증상:** 모든 `kubectl` 명령이 `error: You must be logged in to the server (Unauthorized)`로 실패합니다.

**원인:** kubeconfig가 오래되었거나, AWS 자격 증명이 클러스터를 만든 자격 증명과 다르거나, 토큰이 만료되었습니다.

**해결 방법**

```bash
aws eks update-kubeconfig --region <region> --name <cluster-name>
kubectl cluster-info

aws sts get-caller-identity
```

클러스터가 다른 IAM 주체로 만들어졌다면 모듈이 클러스터 접근을 관리하는 방식인 EKS 액세스 항목을 통해 접근을 부여하세요. 클러스터 생성자나 다른 클러스터 관리자가 다음을 실행하게 하세요.

```bash
aws eks create-access-entry \
  --cluster-name <cluster-name> \
  --principal-arn <iam-role-or-user-arn> \
  --region <region>

aws eks associate-access-policy \
  --cluster-name <cluster-name> \
  --principal-arn <iam-role-or-user-arn> \
  --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSClusterAdminPolicy \
  --access-scope type=cluster \
  --region <region>
```

### Helm 설치 후 ALB가 생성되지 않음

이 항목은 기존 ALB Ingress 모드(다른 게이트웨이 없이 `enable_envoy_gateway = false`)에 적용됩니다. 기본 Envoy Gateway 모드에서는 `kubectl get ingress`가 비어 있는 것이 정상입니다. Terraform 관리 ALB가 `TargetGroupBinding`을 통해 Envoy로 전달하기 때문입니다. 대신 `make status`와 `kubectl get gateway,httproute -n langsmith`를 확인하세요.

**증상:** 몇 분이 지나도 `kubectl get ingress -n langsmith`에 ADDRESS가 표시되지 않습니다.

**원인:** AWS Load Balancer Controller가 실행되지 않거나 IRSA 권한이 없거나, `alb_scheme = "internal"`이 설정되어 있습니다(내부 ALB에는 공인 주소가 없습니다. [ALB에 공인 주소가 없음](#alb-has-no-public-address-internal-scheme) 참고).

**해결 방법**

```bash
kubectl get pods -n kube-system | grep aws-load-balancer
kubectl logs -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller --tail=50
kubectl get sa -n kube-system aws-load-balancer-controller -o yaml | grep eks.amazonaws.com

kubectl get ingress -n langsmith \
  -o jsonpath='{.items[0].status.loadBalancer.ingress[0].hostname}'
aws elbv2 describe-load-balancers --query "LoadBalancers[?DNSName=='<alb-dns-name>'].State"
```

### EKS 파드에서 RDS 연결 거부됨

**증상:** 백엔드 로그에 RDS 엔드포인트에 대한 `connection refused` 또는 `timeout`이 표시됩니다.

**원인:** RDS 보안 그룹이 VPC CIDR의 인바운드 TCP 5432를 허용하지 않습니다. 모듈의 보안 그룹은 VPC CIDR을 허용합니다. `postgres_existing_security_group_id`가 설정된 경우 Terraform이 규칙을 관리하지 않으므로 직접 사용하는 보안 그룹에서 이를 허용해야 합니다.

**해결 방법**

```bash
aws eks describe-cluster --name <cluster-name> \
  --query "cluster.resourcesVpcConfig.clusterSecurityGroupId"

aws rds describe-db-instances \
  --db-instance-identifier <db-id> \
  --query "DBInstances[0].VpcSecurityGroups"

aws ec2 describe-security-group-rules \
  --filter "Name=group-id,Values=<rds-sg-id>"
```

`postgres` 모듈은 보안 그룹을 자동으로 설정합니다. 규칙이 없으면 다시 적용하세요.

```bash
make apply ARGS="-target=module.postgres"
```

### 파드에서 S3 접근 거부됨(IRSA 미구성)

**증상:** S3를 읽거나 쓸 때 백엔드 로그에 `AccessDenied`가 표시됩니다.

**원인:** 구성 요소의 서비스 계정에 IRSA 어노테이션이 없거나 S3 VPC Gateway Endpoint가 올바르게 라우팅하지 않습니다.

**해결 방법**

```bash
kubectl get sa -n langsmith -o yaml | grep eks.amazonaws.com

aws ec2 describe-vpc-endpoints \
  --filters "Name=service-name,Values=com.amazonaws.<region>.s3" \
  --query "VpcEndpoints[].State"

# Run the test pod as an annotated service account; other service accounts have no AWS credentials
kubectl run s3-test --rm -it --image=amazon/aws-cli -n langsmith \
  --overrides='{"spec":{"serviceAccountName":"<annotated-service-account>"}}' -- \
  s3 ls s3://<bucket-name>
```

`make init-values`는 각 구성 요소의 서비스 계정(backend, platform-backend, queue, ingest-queue, playground, Agent Server 호스팅 서비스)에 어노테이션을 추가합니다. 어노테이션이 없으면 `terraform.tfvars`에서 `create_langsmith_irsa_role = true`인지 확인한 다음 `make init-values && make deploy`를 실행하세요.

### ElastiCache Redis 연결 타임아웃

**증상:** 파드가 Redis에 연결할 수 없습니다. 로그에 `dial tcp: i/o timeout`이 표시됩니다.

**원인:** ElastiCache 보안 그룹이 VPC CIDR의 인바운드 TCP 6379를 허용하지 않습니다. 모듈의 보안 그룹은 VPC CIDR을 허용합니다. `redis_existing_security_group_id`가 설정된 경우 직접 사용하는 보안 그룹에서 이를 허용해야 합니다.

**해결 방법**

```bash
aws elasticache describe-cache-clusters \
  --cache-cluster-id <cluster-id> \
  --query "CacheClusters[0].SecurityGroups"

kubectl run redis-test --rm -it --image=redis:7 -n langsmith -- \
  redis-cli --tls -h <elasticache-endpoint> -a <auth-token> ping
```

ElastiCache는 전송 중 암호화가 활성화되어 있으므로 `redis-cli`에 `--tls`가 필요합니다.

### 인터넷 이그레스가 없는 VPC에서 이미지 풀 타임아웃

**증상:** 파드가 `ImagePullBackOff` 또는 `ErrImagePull` 상태로 남아 있습니다. `<account-id>.dkr.ecr.<region>.amazonaws.com`에서 가져오는 동안 `kubectl describe pod`에 `dial tcp <ip>:443: i/o timeout`이 표시됩니다.

**원인:** 모듈은 VPC에 S3 Gateway 엔드포인트만 만들고 ECR 인터페이스 엔드포인트는 만들지 않습니다. 모듈이 만든 VPC는 NAT 게이트웨이를 통해 이그레스를 보냅니다. NAT 게이트웨이가 없는 직접 가져온 VPC(`create_vpc = false`)에서는 노드가 ECR API와 레지스트리로 가는 경로가 없습니다.

**해결 방법:** 프라이빗 DNS를 활성화한 `ecr.api`와 `ecr.dkr` 인터페이스 엔드포인트를 프라이빗 서브넷에 만들고, VPC CIDR의 TCP 443을 허용하는 보안 그룹을 적용하세요. 이미지 레이어는 기존 Gateway 엔드포인트를 통해 S3에서 다운로드됩니다.

```bash
aws ec2 create-security-group --group-name <name>-ecr-endpoints \
  --description "ECR interface endpoints" --vpc-id <vpc-id> --region <region>
aws ec2 authorize-security-group-ingress --group-id <endpoint-sg-id> \
  --protocol tcp --port 443 --cidr <vpc-cidr> --region <region>
aws ec2 create-vpc-endpoint --vpc-id <vpc-id> --vpc-endpoint-type Interface \
  --service-name com.amazonaws.<region>.ecr.api --subnet-ids <private-subnet-ids> \
  --security-group-ids <endpoint-sg-id> --private-dns-enabled --region <region>
aws ec2 create-vpc-endpoint --vpc-id <vpc-id> --vpc-endpoint-type Interface \
  --service-name com.amazonaws.<region>.ecr.dkr --subnet-ids <private-subnet-ids> \
  --security-group-ids <endpoint-sg-id> --private-dns-enabled --region <region>
```

ECR 외부에서 호스팅되는 이미지에는 여전히 이그레스 또는 비공개 ECR 저장소의 사본이 필요합니다.

### EKS 노드가 자동 확장되지 않음

**증상:** 파드가 `Pending` 상태로 남아 있습니다. 노드 수가 늘어나지 않습니다.

**원인:** Cluster Autoscaler에 IAM 권한이 없거나, 잘못된 ASG를 대상으로 하거나, 노드 그룹에서 `min_size = max_size`입니다.

**해결 방법**

```bash
kubectl logs -n kube-system -l app=cluster-autoscaler --tail=50

aws autoscaling describe-auto-scaling-groups \
  --query "AutoScalingGroups[?contains(Tags[].Key, 'k8s.io/cluster-autoscaler/<cluster-name>')].[AutoScalingGroupName]" \
  --output table
```

### cert-manager가 Let's Encrypt 인증서를 발급하지 못함

**증상:** `kubectl get certificate -n langsmith`에 `READY=False`가 표시됩니다. HTTP01 챌린지가 실패하고 있습니다.

**원인:** ALB가 포트 80을 cert-manager 솔버 파드로 전달하지 않거나 도메인의 DNS 레코드가 ALB를 가리키지 않습니다.

**해결 방법**

```bash
kubectl describe certificate <cert-name> -n langsmith
kubectl get challenges -n langsmith

aws elbv2 describe-listeners --load-balancer-arn <alb-arn>

dig +short <your-langsmith-domain>
# Expected: CNAME to the ALB DNS name
```

### postgres_deletion_protection이 terraform destroy를 막음

**증상**

```
Error: deleting RDS DB Instance: InvalidParameterCombination:
Cannot delete, DeletionProtection is enabled.
```

**해결 방법:** `terraform.tfvars`에서 삭제 보호를 비활성화하고, 적용한 다음 삭제하세요.

```hcl
postgres_deletion_protection          = false
smithdb_metastore_deletion_protection = false   # only if SmithDB is enabled
```

```bash
source infra/scripts/setup-env.sh
make apply
make destroy
make purge-secrets
make clean
```

아직 LangSmith를 제거하지 않았다면 `make destroy` 전에 `make uninstall`을 실행하세요. 전체 순서는 [해체](self-host-terraform-aws-quick-reference.md#teardown)를 참고하세요.

`postgres_skip_final_snapshot = true`가 아니면 RDS는 `<identifier>-final`이라는 최종 스냅샷을 만듭니다. SmithDB가 활성화된 경우 `smithdb_metastore_skip_final_snapshot = true`가 아니면 메타스토어 RDS도 `-final` 스냅샷을 만듭니다. 이 스냅샷이 있는 동안 다시 삭제하면 `DBSnapshotAlreadyExists`로 실패합니다. 이전 스냅샷을 삭제하거나 `postgres_skip_final_snapshot = true`를 설정하세요.

### ESO 동기화 실패: langsmith-config 시크릿 누락

**증상:** 파드가 `CreateContainerConfigError`에서 멈춥니다. `kubectl get secret langsmith-config -n langsmith`가 `NotFound`를 반환합니다.

**원인:** ESO 동기화는 전부 아니면 전무입니다. `ExternalSecret`이 참조하는 SSM 매개변수 중 하나라도 없으면 ESO는 Kubernetes Secret을 만들지 않습니다. 누락된 매개변수와 관련 없는 파드를 포함해 모든 파드가 실패합니다.

**해결 방법**

```bash
kubectl get externalsecret langsmith-config -n langsmith
kubectl describe externalsecret langsmith-config -n langsmith

./infra/scripts/manage-ssm.sh validate
./infra/scripts/manage-ssm.sh list

source ./infra/scripts/setup-env.sh
make apply-eso
```

`validate`는 `ExternalSecret`에 항상 필요한 `langsmith-admin-email`을 확인하지 않으며, `enable_sandboxes = true`일 때 필수인 `sandbox-callback-signing-jwk`를 선택 사항으로 취급합니다. `list` 출력에서 두 키를 모두 확인하세요.

`describe` 출력은 어떤 `remoteRef.key`가 실패했는지 보여줍니다. SSM 접두사 `/langsmith/{name_prefix}-{environment}/`와 대조하세요.

### SSM 매개변수 접두사 불일치

**증상:** `manage-ssm.sh validate`는 통과하지만 ESO가 여전히 동기화하지 못합니다. 또는 `setup-env.sh`가 ESO가 예상하는 것과 다른 접두사 아래에 매개변수를 기록했습니다.

**원인:** SSM 접두사는 `terraform.tfvars`의 `name_prefix`와 `environment`에서 도출됩니다. 초기 설정 후 이 값이 바뀌면 이전 매개변수는 이전 접두사 아래에 있고 ESO는 새 접두사 아래에서 찾습니다.

**해결 방법**

```bash
kubectl get externalsecret langsmith-config -n langsmith -o yaml | grep 'key:'

./infra/scripts/manage-ssm.sh list

# Preview the copy, then re-run without --dry-run (add --delete-old to remove the old parameters)
./infra/scripts/migrate-ssm.sh --old-prefix /langsmith/<old-name-prefix>-<old-environment> --dry-run
```

`v0.17.0`과 `v0.16.*` 모듈 릴리스에서는 `migrate-ssm.sh`의 실제 복사가 실패합니다. `put-parameter` 호출이 AWS CLI가 거부하는 `--output none`을 전달하므로 모든 매개변수가 `FAILED`로 보고됩니다. bash 4.1 이상에서는 첫 매개변수 이후 스크립트가 종료될 수도 있습니다. `--dry-run`으로 키를 나열한 다음 AWS CLI로 하나씩 복사하세요.

```bash
OLD=/langsmith/<old-name-prefix>-<old-environment>
NEW=/langsmith/<name_prefix>-<environment>
for key in <key-1> <key-2>; do
  aws ssm put-parameter --region <region> --type SecureString --overwrite \
    --name "$NEW/$key" \
    --value "$(aws ssm get-parameter --region <region> --name "$OLD/$key" \
      --with-decryption --query Parameter.Value --output text)" >/dev/null
done
```

!!! warning

    기존 배포에서 `name_prefix`나 `environment`를 절대 변경하지 마세요.

### Terraform 유효성 검사에서 Postgres 비밀번호가 거부됨

**증상**

```
Error: Invalid value for variable "postgres_password"
RDS master password must be 8-128 characters and must not contain '/', '@', '"', single quotes, or spaces.
```

**원인:** 비밀번호가 8자보다 짧거나 128자보다 길거나, RDS가 마스터 비밀번호에 허용하지 않는 문자를 포함합니다.

**해결 방법:** 제한된 문자가 없는 비밀번호를 생성하세요. `setup-env.sh`는 규칙에 맞는 비밀번호를 자동으로 만듭니다. `setup-env.sh`는 이미 설정된 `TF_VAR_postgres_password`를 유지하므로, 유효하지 않은 값을 바꾸려면 먼저 내보낸 변수를 해제하세요.

```bash
./infra/scripts/manage-ssm.sh set postgres-password "$(openssl rand -hex 32)"
unset TF_VAR_postgres_password
source ./infra/scripts/setup-env.sh
make apply
kubectl rollout restart deployment -n langsmith
```

`-target=module.postgres`가 아니라 전체 `make apply`를 실행하세요. 이 타깃은 `langsmith-postgres` Secret을 건너뛰므로 RDS와 LangSmith가 서로 다른 비밀번호를 갖게 됩니다. 실행 중인 파드가 없는 새 배포에서는 재시작을 건너뛰세요.

### 비공개 EKS 클러스터에 연결할 수 없음(배스천 필요)

**증상:** `enable_public_eks_cluster = false`일 때 `kubectl`과 `terraform apply`가 타임아웃됩니다.

**원인:** EKS API 엔드포인트가 비공개입니다. 명령은 배스천 호스트나 VPN 연결을 통해 VPC 안에서 실행해야 합니다.

**해결 방법**

```bash
# If the bastion was provisioned (create_bastion = true)
aws ssm start-session --target <bastion-instance-id>

# From the bastion
aws eks update-kubeconfig --region <region> --name <cluster-name>
kubectl get nodes
```

배스천을 프로비저닝하지 않았다면 `create_bastion = true`를 설정하고 다시 적용하거나, 일시적으로 `enable_public_eks_cluster = true`를 설정하세요.

### ALB에 공인 주소가 없음(internal 스킴)

**증상:** `make status` 또는 `make tf ARGS="output alb_dns_name"`의 ALB 호스트 이름이 `internal-`로 시작하고 VPC 안에서만 확인됩니다.

**원인:** `terraform.tfvars`에 `alb_scheme = "internal"`이 설정되었습니다. 내부 ALB는 VPC 안에서만(VPN, 피어링, PrivateLink) 접근할 수 있습니다.

**해결 방법:** 비공개 배포에서는 의도된 동작입니다. ALB를 공개적으로 접근할 수 있게 하려면 다음과 같이 하세요.

```hcl
alb_scheme = "internet-facing"
```

```bash
make apply
make init-values
make deploy
```

`create_vpc = false`이면 인터넷 연결 ALB에 `public_subnets`도 필요합니다.

### 인그레스 재생성 후 ALB 호스트 이름이 변경됨

이 항목은 ALB 컨트롤러가 ALB를 소유하는 기존 ALB Ingress 모드에 적용됩니다. 이 모드에서 `alb_dns_name`은 사용되지 않는 Terraform 관리 ALB를 가리킵니다.

**증상:** LangSmith URL이 동작하지 않습니다. 에이전트 배포가 `DEPLOYING`에서 멈춥니다. DNS 레코드나 북마크가 더 이상 확인되지 않는 이전 ALB 호스트 이름을 가리킵니다.

**원인:** Kubernetes 인그레스를 삭제하면(`helm uninstall`, `kubectl delete ingress` 또는 네임스페이스 삭제) ALB의 프로비저닝이 해제됩니다. 인그레스를 다시 만들면 호스트 이름이 다른 새 ALB가 발급됩니다. Helm 값의 `config.deployment.url`은 여전히 이전 호스트 이름을 가리키므로 오퍼레이터의 상태 확인이 실패하고 배포가 멈춘 상태로 남습니다.

**예방**

- `init-values.sh`가 인그레스에 설정하는 `group.name` 어노테이션을 유지하세요.
- 호스트 이름에 의존하는 모든 구성을 업데이트할 계획이 아니라면 인그레스를 삭제하지 마세요.
- Helm 4에서는 `--server-side=false` 없이 `helm rollback`을 사용하지 마세요. 인그레스 SSA 충돌로 삭제/재생성 주기가 발생할 수 있습니다.

**해결 방법**

```bash
# 1. Check what hostname the ingress currently has
kubectl get ingress langsmith-ingress -n langsmith \
  -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'

# 2. Redeploy: deploy detects the live hostname, updates the values file, and re-upgrades
make deploy
```

`langsmith_domain`이 설정된 경우 `make deploy`는 호스트 이름을 다시 쓰지 않습니다. 대신 DNS 레코드를 새 ALB로 업데이트하세요.

### 차트 v16 샌드박스 값 거부됨

**증상:** `make deploy`가 `ERROR: langsmith-values-overrides.yaml carries sandboxes.juicefs.csi, the chart 0.16 sandbox schema.`와 함께 종료됩니다.

**원인:** 값 파일이 `v0.16.*` 모듈 릴리스에서 생성되었습니다. 차트 v17에는 JuiceFS CSI 드라이버가 없으며 `sandboxes.juicefs.csi` 블록을 무시합니다.

**해결 방법:** 차트 v17 스키마로 값을 다시 생성한 다음 다시 배포하세요.

```bash
make init-values
make deploy
```

### 차트 v16 JuiceFS 볼륨에서 배포가 멈춤

**증상:** `make deploy`가 `ERROR: namespace langsmith still mounts sandbox volumes through the chart 0.16 JuiceFS CSI driver.`와 이어지는 `kubectl delete` 명령을 출력하고 종료됩니다.

**원인:** 차트 v17은 JuiceFS CSI 드라이버를 제거합니다. 차트 v16 샌드박스 볼륨이 아직 마운트된 상태에서 업그레이드하면 이전 `sandbox-host` 파드가 `Terminating`에서 멈추므로, `deploy.sh`가 업그레이드 전에 멈춥니다.

**해결 방법:** 드라이버가 아직 실행 중일 때 출력된 `kubectl delete` 명령을 실행하세요. `juicefs-csi-*` 파드만 남을 때까지 기다린 다음 다시 배포하세요.

```bash
kubectl get pods -n langsmith | grep juicefs
make deploy
```

드레인하는 동안 실행 중인 샌드박스는 중지됩니다. 데이터는 S3와 Redis에 남아 있으며 차트 v17이 같은 JuiceFS 볼륨을 마운트합니다.

### 차트 v15 값 파일 거부됨

**증상:** `make deploy`가 `ERROR: these values files use the chart 0.15 schema, which chart 0.16 rejects:`와 이어지는 파일 목록을 출력하고 종료됩니다.

**원인:** 차트 v16은 `config.insights`, `config.polly`, `backend.agentBootstrap`을 제거했습니다. `make init-values`는 애드온 값 파일이 없을 때만 만들기 때문에 차트 v15에서 생성된 파일이 업그레이드 후에도 남습니다.

**해결 방법:** 나열된 파일을 `helm/values/`에서 삭제한 다음 다시 생성하고 다시 배포하세요.

```bash
make init-values
make deploy
```

### AWS 자격 증명 없이 setup-env.sh를 실행함

**증상:** `setup-env.sh`를 소싱한 후 `make secrets`가 모든 매개변수를 `✗ MISSING`으로 표시하고 `aws sts get-caller-identity`가 실패합니다.

**원인:** 활성 AWS 자격 증명이 없었습니다. 스크립트는 여전히 `TF_VAR_*`를 내보내고 경고만 출력합니다.

**해결 방법:** 로그인한 다음 같은 셸에서 스크립트를 다시 소싱하세요. 다시 입력을 요청하지 않고 내보낸 값을 SSM에 채웁니다. 이를 미리 발견하려면 먼저 `make preflight`를 실행하세요.

```bash
aws sso login --profile <profile>
export AWS_PROFILE=<profile>
aws sts get-caller-identity
source infra/scripts/setup-env.sh
```

SSM에 접근할 수 없으면 스크립트는 `infra/`에 `.pg_password`, `.api_key_salt`, `.jwt_secret`, `.license_key`, `.admin_password`라는 평문 대체 파일도 작성합니다. `make secrets`에서 모든 매개변수가 SSM에 있는 것으로 표시되면 삭제하세요.

### 노드 그룹 확장 변경이 Terraform으로 적용되지 않음

**증상:** `terraform.tfvars`에서 `min_size` 또는 `max_size`를 변경해도 `terraform plan`에 "No changes"가 표시됩니다.

**원인:** ASG가 외부에서(AWS CLI, 콘솔 또는 클러스터 오토스케일러) 변경되었고 Terraform 상태에 이미 새 값이 반영되어 있습니다. 커뮤니티 EKS 모듈은 오토스케일러가 관리할 수 있도록 `desired_size` 변경을 무시합니다. `min_size`와 `max_size`는 정상적으로 전파되어야 합니다.

**해결 방법**

```bash
terraform refresh
terraform plan

# For an immediate change, use the AWS CLI directly
aws eks update-nodegroup-config \
  --cluster-name <cluster> \
  --nodegroup-name <nodegroup> \
  --scaling-config minSize=3,maxSize=8,desiredSize=5 \
  --region <region>
```

## 진단 명령

### 클러스터 접근

```bash
aws eks update-kubeconfig --region <region> --name <cluster-name>
kubectl config current-context
kubectl get nodes -o wide
aws sts get-caller-identity
```

### 파드

```bash
kubectl get pods -n langsmith
kubectl get pods -n langsmith -w
kubectl describe pod <pod-name> -n langsmith
kubectl logs <pod-name> -n langsmith --tail=50
kubectl logs <pod-name> -n langsmith --previous --tail=50
kubectl logs -n langsmith deploy/langsmith-backend --tail=100 -f
```

### ALB와 인그레스

```bash
# Default Envoy Gateway mode
kubectl get gateway,httproute -n langsmith
kubectl get targetgroupbinding -A

# Classic ALB Ingress mode
kubectl get ingress -n langsmith
kubectl describe ingress -n langsmith
aws elbv2 describe-load-balancers --query "LoadBalancers[?contains(LoadBalancerName, '<name_prefix>-<environment>')]"
```

### TLS와 인증서

```bash
kubectl get certificate -n langsmith
kubectl describe certificate <cert-name> -n langsmith
kubectl get challenges -n langsmith
kubectl get clusterissuer
```

### ESO와 시크릿

```bash
kubectl get externalsecret -n langsmith
kubectl describe externalsecret langsmith-config -n langsmith
kubectl get clustersecretstore langsmith-ssm
kubectl get secret langsmith-config -n langsmith -o jsonpath='{.data}' | jq 'keys'
./infra/scripts/manage-ssm.sh validate
./infra/scripts/manage-ssm.sh diff
```

### Helm

```bash
helm status langsmith -n langsmith
helm history langsmith -n langsmith
helm get values langsmith -n langsmith
```

### IRSA와 IAM

```bash
kubectl get sa -n langsmith -o yaml | grep eks.amazonaws.com
make tf ARGS="output langsmith_irsa_role_arn"
aws iam get-role --role-name <irsa-role-name>
```

### Agent Server 호스팅 {#langsmith-deployment}

```bash
kubectl get pods -n langsmith | grep -E "host-backend|listener|operator"
kubectl get lgp -n langsmith
kubectl get crd | grep langchain
kubectl get pods -n keda
```

### 빠른 상태 확인

```bash
echo "=== Context ===" && kubectl config current-context
echo "=== Nodes ===" && kubectl get nodes
echo "=== Pods ===" && kubectl get pods -n langsmith
echo "=== Routes ===" && kubectl get gateway,httproute,ingress -n langsmith
echo "=== Helm ===" && helm status langsmith -n langsmith 2>/dev/null | grep -E "STATUS|LAST DEPLOYED"
```
