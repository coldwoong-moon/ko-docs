<!-- 원문: https://arize.com/docs/phoenix/self-hosting/deployment-options/aws-with-cloudformation | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# CloudFormation으로 AWS에 배포하기

CloudFormation을 사용해 Phoenix를 AWS Fargate에 배포할 수 있습니다

## 사전 요구 사항

**AWS 계정과 CLI**

* [AWS 계정](https://www.googleadservices.com/pagead/aclk?sa=L\&ai=DChsSEwiAtLCbkOqMAxUSAa0GHXCbNXsYACICCAEQABoCcHY\&ae=2\&aspm=1\&co=1\&ase=5\&gclid=Cj0KCQjw2ZfABhDBARIsAHFTxGwg0XwS9htaZw1EV3FQkuQkeRBffwh7i_zMVLieS6vZVVN6_0C_aO4aAr_lEALw_wcB\&ei=RsAGaKGZO52_0PEPjr3TgQw\&ohost=www.google.com\&cid=CAESVuD2SCOo1kgykltK7QlneZO0kLjLVm-DLo7K-rZ_XoWbVM-U6idlYAS9y_mWcJ4NbmQ708KWp8jyoVeqtfRilZiTt4Y6dLdSq2xpvHvSjMlfCp9Rrvm1\&sig=AOD64_0SOO-BnErIbCFIx6UqvzYtcdt8Uw\&q\&sqi=2\&adurl\&ved=2ahUKEwih1KubkOqMAxWdHzQIHY7eNMAQ0Qx6BAgJEAE).

* [AWS CLI v2를 설치](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html#getting-started-install-instructions)하고, CloudFormation 스택을 배포할 수 있는 자격 증명으로 설정(`aws configure`)해야 합니다.

**나중에 사용할 수 있도록 AWS 계정과 리전 내보내기**

CloudFormation이나 ECR 명령을 실행하기 전에, 계정과 리전을 매번 반복해서 입력하지 않도록 환경 변수 두 개를 내보내세요.

```bash
# grab your AWS account ID and default region from your CLI creds
export ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
export REGION=$(aws configure get region)
```

## IAM 권한

아래의 CloudFormation 스택을 배포하기 전에, CI/CD 사용자나 역할이 맡을 수 있는 최소 권한의 관리형 정책 하나가 필요합니다.

**다음 정책 문서를** `permissions.json`으로 **저장하세요**.

```json title="permissions.json"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "cloudformation:CreateStack",
        "cloudformation:UpdateStack",
        "cloudformation:DeleteStack",
        "cloudformation:DescribeStacks",
        "cloudformation:ListStacks",
        "cloudformation:ValidateTemplate"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "iam:CreateRole",
        "iam:DeleteRole",
        "iam:AttachRolePolicy",
        "iam:DetachRolePolicy",
        "iam:PutRolePolicy",
        "iam:DeleteRolePolicy",
        "iam:PassRole"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ec2:DescribeVpcs",
        "ec2:DescribeSubnets",
        "ec2:DescribeRouteTables",
        "ec2:DescribeSecurityGroups",
        "ec2:CreateSecurityGroup",
        "ec2:DeleteSecurityGroup",
        "ec2:AuthorizeSecurityGroupIngress",
        "ec2:RevokeSecurityGroupIngress",
        "ec2:AuthorizeSecurityGroupEgress",
        "ec2:RevokeSecurityGroupEgress"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ecs:CreateCluster",
        "ecs:DeleteCluster",
        "ecs:DescribeClusters",
        "ecs:RegisterTaskDefinition",
        "ecs:DeregisterTaskDefinition",
        "ecs:DescribeTaskDefinition",
        "ecs:CreateService",
        "ecs:UpdateService",
        "ecs:DeleteService",
        "ecs:DescribeServices",
        "ecs:RunTask",
        "ecs:StopTask",
        "ecs:DescribeTasks"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ecr:CreateRepository",
        "ecr:DeleteRepository",
        "ecr:DescribeRepositories",
        "ecr:GetAuthorizationToken",
        "ecr:BatchGetImage",
        "ecr:InitiateLayerUpload",
        "ecr:UploadLayerPart",
        "ecr:CompleteLayerUpload",
        "ecr:PutImage"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "secretsmanager:CreateSecret",
        "secretsmanager:DeleteSecret",
        "secretsmanager:DescribeSecret",
        "secretsmanager:GetSecretValue",
        "secretsmanager:PutSecretValue",
        "secretsmanager:TagResource"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "elasticloadbalancing:CreateLoadBalancer",
        "elasticloadbalancing:DeleteLoadBalancer",
        "elasticloadbalancing:DescribeLoadBalancers",
        "elasticloadbalancing:CreateTargetGroup",
        "elasticloadbalancing:DeleteTargetGroup",
        "elasticloadbalancing:DescribeTargetGroups",
        "elasticloadbalancing:RegisterTargets",
        "elasticloadbalancing:DeregisterTargets",
        "elasticloadbalancing:CreateListener",
        "elasticloadbalancing:DeleteListener",
        "elasticloadbalancing:ModifyListener"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:DeleteLogGroup",
        "logs:DescribeLogGroups",
        "logs:CreateLogStream",
        "logs:DescribeLogStreams",
        "logs:PutLogEvents"
      ],
      "Resource": "*"
    }
  ]
}
```

#### IAM 정책 만들기

```bash
aws iam create-policy \
  --policy-name PhoenixDeployPermissions \
  --policy-document file://permissions.json
```

그러면 새 정책의 ARN이 반환됩니다. 예:

```bash
arn:aws:iam::123456789012:policy/PhoenixDeployPermissions
```

#### 배포 주체에 연결하기

**a) IAM 사용자를 사용하는 경우:**

```bash
aws iam attach-user-policy \
  --user-name <YOUR_DEPLOY_USER> \
  --policy-arn <PASTE ARN HERE>
```

**b) IAM 역할을 사용하는 경우(예: CodeBuild 또는 CI/CD):**

```bash
aws iam attach-role-policy \
  --role-name <YOUR_DEPLOY_ROLE> \
  --policy-arn <PASTE ARN HERE>
```

***

연결하고 나면 그 사용자나 역할은 배포가 만드는 모든 VPC, ECS/Fargate 클러스터, ECR 저장소, Secrets Manager 비밀, ALB, CloudWatch Logs, IAM 역할, CloudFormation 스택을 구성하는 데 필요한 권한만 정확히 갖게 됩니다

## Phoenix와 애플리케이션을 위한 ECR(Elastic Container Registry) 저장소 설정하기

Phoenix와 애플리케이션을 ECS/Fargate에 배포하기 전에 컨테이너 이미지를 Amazon Elastic Container Registry(ECR)에 호스팅해야 합니다. 간단히 정리하면 다음과 같습니다.

#### 1. ECR 저장소 만들기

다음을 한 번 실행하세요.

```bash
# Repository for the Phoenix UI image
aws ecr create-repository \
  --repository-name phoenix \
  --image-scanning-configuration scanOnPush=true \
  --region $REGION

# Repository for your application (agent, backend, frontend, etc.)
aws ecr create-repository \
  --repository-name my-app \
  --image-scanning-configuration scanOnPush=true \
  --region $REGION
```

각 명령은 저장소 URI를 반환합니다.

```bash
$ACCOUNT.dkr.ecr.$REGION.amazonaws.com/phoenix
$ACCOUNT.dkr.ecr.$REGION.amazonaws.com/my-app
```

***

#### 2. Docker를 ECR에 인증하기

```bash
aws ecr get-login-password --region $REGION \
  | docker login \
    --username AWS \
    --password-stdin $ACCOUNT.dkr.ecr.$REGION.amazonaws.com
```

이 명령은 푸시와 풀을 할 수 있도록 Docker 자격 증명을 기록합니다.

***

### 3. Phoenix와 앱(백엔드, 프런트엔드, db) 푸시하기

로컬에서 빌드했다면 다음과 같이 합니다.

```bash
# Tag your local Phoenix image
docker pull arizephoenix/phoenix
docker tag arizephoenix/phoenix:latest \
  $ACCOUNT.dkr.ecr.$REGION.amazonaws.com/phoenix:latest

# Push to ECR
docker push $ACCOUNT.dkr.ecr.$REGION.amazonaws.com/phoenix:latest

# Repeat for your app
docker tag my-app:latest \
  $ACCOUNT.dkr.ecr.$REGION.amazonaws.com/my-app:latest
docker push $ACCOUNT.dkr.ecr.$REGION.amazonaws.com/my-app:latest
```

## VPC와 서브넷 만들기

**다음 CloudFormation 템플릿을** `phoenix-network.yml`로 **저장하세요**.

```yaml title="phoenix-network.yml"
# phoenix-network.yml – minimal 2-AZ VPC with public + private subnets + NAT
AWSTemplateFormatVersion: '2010-09-09'
Description: Two-AZ VPC (10.0.0.0/16) with public & private subnets

Parameters:
  AZ1: {Type: AWS::EC2::AvailabilityZone::Name}
  AZ2: {Type: AWS::EC2::AvailabilityZone::Name}

Resources:
  VPC:
    Type: AWS::EC2::VPC
    Properties:
      CidrBlock: 10.0.0.0/16
      EnableDnsSupport: true
      EnableDnsHostnames: true
      Tags: [{Key: Name, Value: phoenix-vpc}]

  InternetGateway:
    Type: AWS::EC2::InternetGateway

  AttachGateway:
    Type: AWS::EC2::VPCGatewayAttachment
    Properties:
      VpcId: !Ref VPC
      InternetGatewayId: !Ref InternetGateway

  PublicRouteTable:
    Type: AWS::EC2::RouteTable
    Properties: {VpcId: !Ref VPC}

  PublicRoute:
    Type: AWS::EC2::Route
    Properties:
      RouteTableId: !Ref PublicRouteTable
      DestinationCidrBlock: 0.0.0.0/0
      GatewayId: !Ref InternetGateway

  # ---------- Public subnets ----------
  PublicSubnet1:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      AvailabilityZone: !Ref AZ1
      CidrBlock: 10.0.0.0/24
      MapPublicIpOnLaunch: true
      Tags: [{Key: Name, Value: public-az1}]

  PublicSubnet2:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      AvailabilityZone: !Ref AZ2
      CidrBlock: 10.0.1.0/24
      MapPublicIpOnLaunch: true
      Tags: [{Key: Name, Value: public-az2}]

  AssocPub1:                       # attach route table
    Type: AWS::EC2::SubnetRouteTableAssociation
    Properties:
      SubnetId: !Ref PublicSubnet1
      RouteTableId: !Ref PublicRouteTable

  AssocPub2:
    Type: AWS::EC2::SubnetRouteTableAssociation
    Properties:
      SubnetId: !Ref PublicSubnet2
      RouteTableId: !Ref PublicRouteTable

  # ---------- NAT for private subnets ----------
  NatEIP:
    Type: AWS::EC2::EIP
    Properties: {Domain: vpc}

  NatGateway:
    Type: AWS::EC2::NatGateway
    Properties:
      AllocationId: !GetAtt NatEIP.AllocationId
      SubnetId: !Ref PublicSubnet1

  PrivateRouteTable:
    Type: AWS::EC2::RouteTable
    Properties: {VpcId: !Ref VPC}

  PrivateRoute:
    Type: AWS::EC2::Route
    Properties:
      RouteTableId: !Ref PrivateRouteTable
      DestinationCidrBlock: 0.0.0.0/0
      NatGatewayId: !Ref NatGateway

  # ---------- Private subnets ----------
  PrivateSubnet1:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      AvailabilityZone: !Ref AZ1
      CidrBlock: 10.0.10.0/24
      Tags: [{Key: Name, Value: private-az1}]

  PrivateSubnet2:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      AvailabilityZone: !Ref AZ2
      CidrBlock: 10.0.11.0/24
      Tags: [{Key: Name, Value: private-az2}]

  AssocPriv1:
    Type: AWS::EC2::SubnetRouteTableAssociation
    Properties:
      SubnetId: !Ref PrivateSubnet1
      RouteTableId: !Ref PrivateRouteTable

  AssocPriv2:
    Type: AWS::EC2::SubnetRouteTableAssociation
    Properties:
      SubnetId: !Ref PrivateSubnet2
      RouteTableId: !Ref PrivateRouteTable

Outputs:
  VpcId:               {Value: !Ref VPC,               Export: {Name: Phoenix-VpcId}}
  PublicSubnetIds:     {Value: !Join [',', [!Ref PublicSubnet1,  !Ref PublicSubnet2]],
                        Export: {Name: Phoenix-PublicSubnets}}
  PrivateSubnetIds:    {Value: !Join [',', [!Ref PrivateSubnet1, !Ref PrivateSubnet2]],
                        Export: {Name: Phoenix-PrivateSubnets}}
```

이 템플릿은 다음을 수행합니다.

1. DNS를 지원하는 **VPC를 만듭니다**(예: 10.0.0.0/16)

2. 인터넷에 노출되는 구성 요소(ALB, NAT 게이트웨이)를 위해 **퍼블릭 서브넷 두 개를 프로비저닝합니다**(AZ마다 하나)

3. ECS 태스크(Phoenix, 에이전트, 백엔드 서비스)를 위해 **프라이빗 서브넷 두 개를 프로비저닝합니다**(AZ마다 하나)

4. 프라이빗 태스크가 외부(비밀, Docker 레지스트리, 외부 API)에 접근할 수 있도록 첫 번째 퍼블릭 서브넷에 **NAT 게이트웨이를 배포합니다**

5. 하위 스택에서 쉽게 사용할 수 있도록 VPC ID와 쉼표로 구분된 퍼블릭/프라이빗 서브넷 ID를 **내보냅니다**

#### 배포 명령:

```bash
aws cloudformation deploy \
  --template-file phoenix-network.yml \
  --stack-name phoenix-network \
  --parameter-overrides \
      AZ1=us-west-2a \
      AZ2=us-west-2b \
  --capabilities CAPABILITY_NAMED_IAM
```

AZ1과 AZ2를 자신의 리전에 맞게 변경하세요.

**이제 AWS -> CloudFormation -> Stacks -> phoenix-network -> Outputs에서 VPC와 퍼블릭 및 프라이빗 서브넷 ID를 확인할 수 있습니다.**

#### 여러 구성 요소로 확장하기

**여러 서비스**(예: 별도의 프런트엔드, 백엔드, 워커 풀)를 실행할 계획이라면 다음을 고려하세요.

* **추가 서브넷** 자체 라우팅 테이블과 보안 규칙을 가진, AZ에 분산된 서브넷(예: "app‑subnets", "db‑subnets")을 추가로 나눌 수 있습니다.

* **계층별 보안 그룹**

    * **ALB SG**: 0.0.0.0/0에서 들어오는 HTTP(S)를 허용

    * **App SG**: ALB SG에서 HTTP 포트로 들어오는 트래픽을 허용

    * **DB SG**: App SG에서 데이터베이스 포트로 들어오는 트래픽만 허용

## Phoenix 배포하기(인증 포함)

**다음 CloudFormation 템플릿을** `phoenix-auth.yml`로 **저장하세요**.

```yaml title="phoenix-auth.yml"
AWSTemplateFormatVersion: '2010-09-09'
Description: Bootstrap Phoenix (auth enabled) on Fargate behind an ALB. Phase 1 - no agent; goal is to log in and create a System API key.

###############################################################################
# 1. Parameters – only what we need
###############################################################################
Parameters:
  PhoenixImageUri:
    Type: String
    Description: Phoenix image (e.g. 123456789012.dkr.ecr.us-west-2.amazonaws.com/phoenix:latest)

  VpcId:
    Type: AWS::EC2::VPC::Id

  PublicSubnetIds:
    Type: List<AWS::EC2::Subnet::Id>
    Description: Two or more public subnets for the ALB

  PrivateSubnetIds:
    Type: List<AWS::EC2::Subnet::Id>
    Description: Two or more private subnets for the tasks

###############################################################################
# 2. Resources
###############################################################################
Resources:

  # ────────────────────────────────────────────────────────────────────────────
  # Networking (security groups)
  # ────────────────────────────────────────────────────────────────────────────
  ALBSecurityGroup:
    Type: AWS::EC2::SecurityGroup
    Properties:
      VpcId: !Ref VpcId
      GroupDescription: Allow HTTP from anywhere to ALB
      SecurityGroupIngress:
        - IpProtocol: tcp
          FromPort: 80
          ToPort: 80
          CidrIp: 0.0.0.0/0      # tighten later if you wish

  TaskSecurityGroup:
    Type: AWS::EC2::SecurityGroup
    Properties:
      VpcId: !Ref VpcId
      GroupDescription: Allow ALB tasks on port 6006
      SecurityGroupIngress:
        - IpProtocol: tcp
          FromPort: 6006
          ToPort: 6006
          SourceSecurityGroupId: !Ref ALBSecurityGroup
      SecurityGroupEgress:
        - IpProtocol: -1
          CidrIp: 0.0.0.0/0

  # ────────────────────────────────────────────────────────────────────────────
  # Auth signing key (PHOENIX_SECRET)
  # ────────────────────────────────────────────────────────────────────────────
  PhoenixJwtSecret:
    Type: AWS::SecretsManager::Secret
    Properties:
      Name: phoenix-jwt-secret
      Description: Signing key for Phoenix auth (in "secret" JSON field)
      GenerateSecretString:
        SecretStringTemplate: "{}"
        GenerateStringKey: secret
        PasswordLength: 32
        ExcludePunctuation: false

  # ────────────────────────────────────────────────────────────────────────────
  # IAM roles
  # ────────────────────────────────────────────────────────────────────────────
  TaskExecutionRole:
    Type: AWS::IAM::Role
    Properties:
      AssumeRolePolicyDocument:
        Version: '2012-10-17'
        Statement:
          - Effect: Allow
            Principal: { Service: ecs-tasks.amazonaws.com }
            Action: sts:AssumeRole
      ManagedPolicyArns:
        - arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy
      Policies:
        - PolicyName: ReadJwtSecret
          PolicyDocument:
            Version: '2012-10-17'
            Statement:
              - Effect: Allow
                Action: secretsmanager:GetSecretValue
                Resource: !Ref PhoenixJwtSecret

  TaskRole:
    Type: AWS::IAM::Role
    Properties:
      AssumeRolePolicyDocument:
        Version: '2012-10-17'
        Statement:
          - Effect: Allow
            Principal: { Service: ecs-tasks.amazonaws.com }
            Action: sts:AssumeRole

  # ────────────────────────────────────────────────────────────────────────────
  # Logging
  # ────────────────────────────────────────────────────────────────────────────
  LogGroup:
    Type: AWS::Logs::LogGroup
    Properties:
      RetentionInDays: 7

  # ────────────────────────────────────────────────────────────────────────────
  # ECS cluster, task definition, service
  # ────────────────────────────────────────────────────────────────────────────
  Cluster:
    Type: AWS::ECS::Cluster

  TaskDefinition:
    Type: AWS::ECS::TaskDefinition
    Properties:
      RequiresCompatibilities: [FARGATE]
      Cpu: 1024
      Memory: 4096
      NetworkMode: awsvpc
      ExecutionRoleArn: !GetAtt TaskExecutionRole.Arn
      TaskRoleArn:       !GetAtt TaskRole.Arn
      RuntimePlatform:
        CpuArchitecture: ARM64
        OperatingSystemFamily: LINUX
      ContainerDefinitions:
        - Name: phoenix
          Image: !Ref PhoenixImageUri
          PortMappings:
            - ContainerPort: 6006
            - ContainerPort: 4317
          Environment:
            - Name: PHOENIX_ENABLE_AUTH
              Value: "true"
          Secrets:
            - Name: PHOENIX_SECRET
              ValueFrom: !Sub "${PhoenixJwtSecret}:secret::"
          LogConfiguration:
            LogDriver: awslogs
            Options:
              awslogs-group:         !Ref LogGroup
              awslogs-region:        !Ref AWS::Region
              awslogs-stream-prefix: phoenix
          MemoryReservation: 2048
          Memory:            3584

  # ────────────────────────────────────────────────────────────────────────────
  # Load balancer
  # ────────────────────────────────────────────────────────────────────────────
  ALB:
    Type: AWS::ElasticLoadBalancingV2::LoadBalancer
    Properties:
      Scheme: internet-facing
      Subnets: !Ref PublicSubnetIds
      SecurityGroups: [ !Ref ALBSecurityGroup ]

  TargetGroup:
    Type: AWS::ElasticLoadBalancingV2::TargetGroup
    Properties:
      VpcId: !Ref VpcId
      Port: 6006
      Protocol: HTTP
      TargetType: ip
      HealthCheckPath: /
      Matcher: { HttpCode: 200 }

  Listener:
    Type: AWS::ElasticLoadBalancingV2::Listener
    Properties:
      LoadBalancerArn: !Ref ALB
      Port: 80
      Protocol: HTTP
      DefaultActions:
        - Type: forward
          TargetGroupArn: !Ref TargetGroup

  Service:
    Type: AWS::ECS::Service
    DependsOn: Listener
    Properties:
      Cluster: !Ref Cluster
      DesiredCount: 1
      LaunchType: FARGATE
      TaskDefinition: !Ref TaskDefinition
      NetworkConfiguration:
        AwsvpcConfiguration:
          AssignPublicIp: DISABLED
          Subnets: !Ref PrivateSubnetIds
          SecurityGroups: [ !Ref TaskSecurityGroup ]
      LoadBalancers:
        - TargetGroupArn: !Ref TargetGroup
          ContainerName: phoenix
          ContainerPort: 6006
      HealthCheckGracePeriodSeconds: 300

###############################################################################
# 3. Outputs
###############################################################################
Outputs:
  PhoenixURL:
    Description: "Open this URL → log in as admin@localhost / admin"
    Value: !Sub "http://${ALB.DNSName}"
```

이제 Phoenix를 AWS에 배포할 준비가 되었습니다.

`phoenix-auth.yml` **스택 배포하기**
네트워크 스택의 출력(`VPC‑ID`, `PublicSubnetIds`, `PrivateSubnetIds`)을 새 ECR URI와 함께 사용합니다.

```bash
aws cloudformation deploy \
  --template-file phoenix-auth.yml \
  --stack-name phoenix-auth \
  --capabilities CAPABILITY_NAMED_IAM \
  --parameter-overrides \
    PhoenixImageUri=$ACCOUNT.dkr.ecr.$REGION.amazonaws.com/phoenix:latest \
    VpcId=$(aws cloudformation describe-stacks \
            --stack-name phoenix-network \
            --query 'Stacks[0].Outputs[?OutputKey==`VpcId`].OutputValue' \
            --output text) \
    PublicSubnetIds=$(aws cloudformation describe-stacks \
            --stack-name phoenix-network \
            --query 'Stacks[0].Outputs[?OutputKey==`PublicSubnetIds`].OutputValue' \
            --output text) \
    PrivateSubnetIds=$(aws cloudformation describe-stacks \
            --stack-name phoenix-network \
            --query 'Stacks[0].Outputs[?OutputKey==`PrivateSubnetIds`].OutputValue' \
            --output text)
```

**Phoenix URL 가져오기**

```bash
PHOENIX_URL=$(aws cloudformation describe-stacks \
  --stack-name phoenix-auth \
  --query 'Stacks[0].Outputs[?OutputKey==`PhoenixURL`].OutputValue' \
  --output text)
```

**로그인하고 시스템 API 키 만들기**

* 브라우저에서 `$PHOENIX_URL`로 이동합니다.
* `admin@localhost` / `admin`으로 로그인합니다.
* 새 관리자 비밀번호를 설정합니다.
* **Settings → API Keys**로 이동해 **Create System Key**를 선택합니다.
* **새 키를 복사합니다**(다음 단계에서 필요합니다).

**중요**: **보안 그룹 인그레스**가 완전히 열려 있습니다(포트 80의 `0.0.0.0/0`). CIDR을 알고 있거나 회사 프록시 뒤에 있다면 범위를 좁혀야 합니다.

## Phoenix API 키와 다른 API 키 저장하기

Phoenix 시스템 API 키를 얻었다면 이 키(와 다른 서비스 키)를 묶어 AWS Secrets Manager에 넣으세요.

```bash
# Store Phoenix API key
aws secretsmanager create-secret \
  --name phoenix-system-api-key \
  --description "Phoenix System API Key for OTLP traces" \
  --secret-string '{"PHOENIX_API_KEY":"<PASTE SYSTEM KEY HERE>"}'

# (Optional) Store other service keys similarly:
aws secretsmanager create-secret \
  --name openai-api-key \
  --description "OpenAI API key for LLM calls" \
  --secret-string '{"OPENAI_API_KEY":"<PASTE OPENAI KEY HERE>"}'
```

이제 하위 CloudFormation 템플릿(예: 애플리케이션 스택)에서 `PhoenixArn`, `OpenAIArn` 등의 매개변수로 이 비밀을 참조할 수 있습니다.

## 스팬을 Phoenix로 보내는 앱 배포하기

**다음 CloudFormation 템플릿을** `app.yml`로 **저장하세요**.

```yaml title="app.yml"
AWSTemplateFormatVersion: '2010-09-09'
Description: Agent-only Fargate task that sends traces to an existing Phoenix deployment (phoenix-auth stack).

###############################################################################
# Parameters
###############################################################################
Parameters:

  AgentImageUri:
    Type: String
    Description: ECR image URI for the agent container

  PhoenixHost:
    Type: String
    Description: DNS name (or https://host:port) of the running Phoenix UI, e.g. phoenix-auth-ALB-abc123.us-west-2.elb.amazonaws.com

  VpcId:
    Type: AWS::EC2::VPC::Id

  PrivateSubnetIds:
    Type: List<AWS::EC2::Subnet::Id>

  # ‑‑‑ Secrets stored in AWS Secrets Manager ‑‑‑
  OpenAIArn:
    Type: String
    Description: ARN of secret holding {"OPENAI_API_KEY" "..."}
  PhoenixArn:
    Type: String
    Description: ARN of **system** key secret holding {"PHOENIX_API_KEY" "..."}

  #### ---------- ADD OTHER ARNS FOR OTHER SECRETS HERE ----------

###############################################################################
# Networking
###############################################################################
Resources:

  TaskSecurityGroup:
    Type: AWS::EC2::SecurityGroup
    Properties:
      VpcId: !Ref VpcId
      GroupDescription: Allow outbound Internet for Agent
      SecurityGroupEgress:
        - IpProtocol: -1   # all
          FromPort: 0
          ToPort: 0
          CidrIp: 0.0.0.0/0        # NAT‑GW / IGW handles actual routing

###############################################################################
# Logs
###############################################################################
  LogGroup:
    Type: AWS::Logs::LogGroup
    Properties:
      RetentionInDays: 7

###############################################################################
# IAM
###############################################################################
  TaskExecutionRole:
    Type: AWS::IAM::Role
    Properties:
      AssumeRolePolicyDocument:
        Version: "2012-10-17"
        Statement:
          - Effect: Allow
            Principal:
              Service: ecs-tasks.amazonaws.com
            Action: sts:AssumeRole
      ManagedPolicyArns:
        - arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy
      Policies:
        - PolicyName: ReadSecrets
          PolicyDocument:
            Version: "2012-10-17"
            Statement:
              - Sid: AllowAgentToReadSecrets
                Effect: Allow
                Action: secretsmanager:GetSecretValue
                Resource:
                  - !Ref OpenAIArn
                  - !Ref PhoenixArn
                  #### ---------- ADD OTHER ARNs FOR OTHER SECRETS HERE ----------

  TaskRole:
    Type: AWS::IAM::Role
    Properties:
      AssumeRolePolicyDocument:
        Version: "2012-10-17"
        Statement:
          - Effect: Allow
            Principal:
              Service: ecs-tasks.amazonaws.com
            Action: sts:AssumeRole

###############################################################################
# ECS cluster & task
###############################################################################
  Cluster:
    Type: AWS::ECS::Cluster

  TaskDefinition:
    Type: AWS::ECS::TaskDefinition
    Properties:
      Family: app
      RequiresCompatibilities: [ FARGATE ]
      RuntimePlatform:
        CpuArchitecture: ARM64
        OperatingSystemFamily: LINUX
      Cpu: "512"
      Memory: "1024"
      NetworkMode: awsvpc
      ExecutionRoleArn: !GetAtt TaskExecutionRole.Arn
      TaskRoleArn:      !GetAtt TaskRole.Arn
      ContainerDefinitions:
        - Name: agent
          Image: !Ref AgentImageUri
          Essential: true
          MemoryReservation: 256
          Memory: 512
          Environment:
            - Name: PHOENIX_COLLECTOR_ENDPOINT
              Value: !Sub "http://${PhoenixHost}"
          Secrets:
            - Name: PHOENIX_API_KEY
              ValueFrom: !Sub "${PhoenixArn}:PHOENIX_API_KEY::"

            - Name: OPENAI_API_KEY
              ValueFrom: !Sub "${OpenAIArn}:OPENAI_API_KEY::"

          #### ---------- ADD OTHER SECRETS HERE ----------

          LogConfiguration:
            LogDriver: awslogs
            Options:
              awslogs-group:  !Ref LogGroup
              awslogs-region: !Ref AWS::Region
              awslogs-stream-prefix: agent

###############################################################################
# Service
###############################################################################
  Service:
    Type: AWS::ECS::Service
    Properties:
      Cluster:         !Ref Cluster
      DesiredCount:    1
      LaunchType:      FARGATE
      TaskDefinition:  !Ref TaskDefinition
      NetworkConfiguration:
        AwsvpcConfiguration:
          AssignPublicIp: DISABLED
          SecurityGroups: [ !Ref TaskSecurityGroup ]
          Subnets: !Ref PrivateSubnetIds

###############################################################################
# Outputs
###############################################################################
Outputs:
  AgentTaskDefinition:
    Description: Task definition ARN for the Agent-only task
    Value: !Ref TaskDefinition
```

이 CloudFormation 스택(`app.yml`)은 다음을 시작합니다.

* ECS **클러스터**
* (이미지를 가져오고 비밀을 읽기 위한) **IAM 태스크 실행 역할**과 **태스크 역할**
* 아웃바운드 인터넷 접근을 허용하는 **보안 그룹**
* 컨테이너 로그를 위한 **로그 그룹**
* ECS **태스크 정의**(패밀리: `app`)
* "app" 컨테이너의 사본 하나를 실행하는 ECS **서비스**(Fargate)

앱 컨테이너는 다음을 수행합니다.

1. Secrets Manager에서 OTLP 엔드포인트와 Phoenix API 키를 읽습니다
2. Secrets Manager에서 다른 API 키를 읽습니다
3. Phoenix 배포로 스팬을 내보냅니다

**중요: 이 템플릿은 비밀을 하나만(OpenAI API 키) 사용한다고 가정합니다. 템플릿에** `ADD OTHER ARNS FOR OTHER SECRETS HERE`**라고 표시된 곳마다(**`Parameters` **아래에 한 번,** `ReadSecrets` **정책 아래에 한 번) 추가 비밀의 ARN을 추가하고,** `ADD OTHER SECRETS HERE`**라고 표시된 곳에서 그 비밀을 컨테이너에 노출하세요.**

**템플릿 매개변수**

| 매개변수 | 설명 | 예 |
| :-------------------- | :--------------------------------------------------------------- | :------------------------------------------------------------------ |
| **AgentImageUri** | 에이전트 컨테이너의 ECR URI(태그 포함) | `123456789012.dkr.ecr.us-west-2.amazonaws.com/agent:latest` |
| **PhoenixHost** | Phoenix UI 로드 밸런서의 DNS 이름(스킴 제외) | `phoenix-auth-ALB-abc123.us-west-2.elb.amazonaws.com` |
| **VpcId** | VPC ID | `vpc-0abc123def456ghi7` |
| **PrivateSubnetIds** | ECS 태스크를 위한 프라이빗 서브넷(쉼표로 구분) | `subnet-ccc333,subnet-ddd444` |
| **OpenAIArn** | `{"OPENAI_API_KEY": "…"}`를 담은 Secrets Manager 비밀의 ARN | `arn:aws:secretsmanager:us-west-2:920904165384:secret:openai-key` |
| **PhoenixArn** | `{"PHOENIX_API_KEY": "…"}`를 담은 비밀의 ARN | `arn:aws:secretsmanager:us-west-2:920904165384:secret:phoenix-key` |

**배포 명령 예(비밀이 더 있으면 ARN을 추가하세요):**

```bash
aws cloudformation deploy \
  --template-file app.yml \
  --stack-name app \
  --parameter-overrides \
      AgentImageUri=123456789012.dkr.ecr.us-west-2.amazonaws.com/agent:latest \
      PhoenixHost=phoenix-auth-ALB-abc123.us-west-2.elb.amazonaws.com \
      VpcId=vpc-0abc123def456ghi7 \
      PrivateSubnetIds=subnet-ccc333,subnet-ddd444 \
      OpenAIArn=arn:aws:secretsmanager:us-west-2:920904165384:secret:openai-key \
      PhoenixArn=arn:aws:secretsmanager:us-west-2:920904165384:secret:phoenix-key \
  --capabilities CAPABILITY_NAMED_IAM
```

완료되면 ECS가 에이전트 태스크를 시작하며, 콘솔에서 다음과 같이 확인할 수 있습니다.

```bash
# See the running task
aws ecs list-tasks --cluster agent-only --output table

# Check logs for any “Connectivity to http://<PhoenixHost>” output
aws logs tail \
  --log-group-name /aws/ecs/agent \
  --since 5m
```

**이제 트레이스가 에이전트에서 Phoenix 프로젝트로 흘러 들어갑니다!**

## (선택 사항) 추가 구성 요소(프런트엔드, DB 등)로 확장하기

Phoenix와 에이전트/LLM 태스크가 실행되면 같은 VPC에 더 많은 서비스를 쉽게 추가할 수 있습니다.

1. 프런트엔드, 백엔드, DB 마이그레이션 작업, 워커 서비스 등을 위한 **새 ECR 저장소를 만듭니다**.

2. `app.yml`에 **새 TaskDefinition / Service를 추가합니다**(또는 각각을 별도의 CFN 스택으로 나눕니다).

    ```yaml
    Parameters:
      FrontendImageUri: …
      BackendImageUri: …
      DbMigrationImageUri: …

    Resources:
      # reuse same VpcId, SubnetIds, SecurityGroup
      FrontendTaskDef:
        Type: AWS::ECS::TaskDefinition
        Properties:
          Family: frontend
          ContainerDefinitions:
            - Name: frontend
              Image: !Ref FrontendImageUri
              PortMappings: [{ContainerPort: 80}]
              # …env & secrets…
      FrontendService:
        Type: AWS::ECS::Service
        Properties:
          Cluster: !Ref Cluster
          DesiredCount: 2
          TaskDefinition: !Ref FrontendTaskDef
          LoadBalancers:  # attach to same (or new) ALB
    ```

3. **서브넷 분할** 더 엄격한 격리가 필요하다면 각각 자체 라우팅 테이블과 SG 규칙을 가진 **"app‑subnets"** 와 **"db‑subnets"** 로 나눌 수 있습니다. 추가 서브넷 ID를 출력하도록 `phoenix-network.yml`을 업데이트하기만 하면 됩니다.

4. **계층별 보안 그룹**

    * ALB SG → 80/443에서 0.0.0.0/0 허용

    * App SG → 80에서 ALB SG의 인바운드 허용

    * DB SG → 5432(Postgres) 또는 3306(MySQL)에서 App SG의 인바운드 허용

이 패턴을 사용하면 단순한 "에이전트 전용" 서비스 하나에서 CloudFormation으로 모두 시작하고 관리하는 다계층 아키텍처로 성장할 수 있습니다.
