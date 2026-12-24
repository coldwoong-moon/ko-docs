<!-- 원문: https://docs.docker.com/scout/integrations/ci/jenkins/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout를 Jenkins와 통합하기

다음 스테이지와 단계 정의를 `Jenkinsfile`에 추가하면 Jenkins 파이프라인의 일부로 Docker Scout를 실행할 수 있습니다. 파이프라인에는 Docker Hub에 인증하기 위한 사용자 이름과 비밀번호가 담긴 `DOCKER_HUB` 자격 증명이 필요합니다. 이미지와 태그에 대해 정의된 환경 변수도 필요합니다.

```groovy
pipeline {
    agent {
        // Agent details
    }

    environment {
        DOCKER_HUB = credentials('jenkins-docker-hub-credentials')
        IMAGE_TAG  = 'myorg/scout-demo-service:latest'
    }

    stages {
        stage('Analyze image') {
            steps {
                // Install Docker Scout
                sh 'curl -sSfL https://raw.githubusercontent.com/docker/scout-cli/main/install.sh | sh -s -- -b /usr/local/bin'

                // Log into Docker Hub
                sh 'echo $DOCKER_HUB_PSW | docker login -u $DOCKER_HUB_USR --password-stdin'

                // Analyze and fail on critical or high vulnerabilities
                sh 'docker scout cves $IMAGE_TAG --exit-code --only-severity critical,high'
            }
        }
    }
}
```

이는 Docker Scout를 설치하고, Docker Hub에 로그인한 다음, Docker Scout를 실행하여 이미지와 태그에 대한 CVE 보고서를 생성합니다. 심각도가 critical 또는 high인 취약점만 표시합니다.

!!! note "Note"

    이미지 캐시와 관련된 `permission denied` 오류가 표시되면 [`DOCKER_SCOUT_CACHE_DIR`](../../how-tos/configure-cli.md) 환경 변수를 쓰기 가능한 디렉터리로 설정해 보세요. 또는 `DOCKER_SCOUT_NO_CACHE=true`로 로컬 캐싱을 완전히 비활성화할 수도 있습니다.
