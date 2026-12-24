<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/ansible/ansible-cloud-stack/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Ansible로 Grafana Cloud 스택 생성 및 관리하기

이 가이드는 Grafana용 Ansible 컬렉션을 사용하여 Grafana Cloud 스택을 생성하고 데이터 소스, 대시보드, 폴더를 추가하는 방법을 보여 줍니다. Ansible 플레이북을 통해 Grafana 인프라를 관리합니다.

## 시작하기 전에

시작하기 전에 다음을 사용할 수 있는지 확인하세요.

- Grafana Cloud 계정
- 컴퓨터에 설치된 [Ansible](https://docs.ansible.com/ansible/latest/installation_guide/index.html)

## Grafana Ansible 컬렉션 설치하기

Grafana Ansible 컬렉션을 설치합니다.

```sh
ansible-galaxy collection install grafana.grafana
```

이 컬렉션은 Grafana Cloud 스택과 리소스를 관리하는 데 필요한 모든 모듈을 제공합니다.

## Cloud 스택 생성하기

먼저 Grafana Cloud 액세스 정책을 생성하고 토큰을 받습니다. Ansible 플레이북이 Grafana Cloud 스택을 생성하려면 이 토큰이 필요합니다. [Grafana Cloud 액세스 정책 생성하기](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-policies/create-access-policies/)를 참고하세요.

다음으로 Ansible 플레이북 파일을 생성합니다. 이 Ansible 플레이북은 [Cloud 스택 모듈](https://docs.ansible.com/ansible/latest/collections/grafana/grafana/cloud_stack_module.html#ansible-collections-grafana-grafana-cloud-stack-module)을 사용하여 Grafana Cloud 스택을 생성합니다.

이렇게 하려면 `cloud-stack.yml` 파일을 생성하고 다음을 추가합니다.

```yaml
- name: Create Grafana Cloud stack
  connection: local
  hosts: localhost

  vars:
    grafana_cloud_api_key: '<CLOUD_ACCESS_POLICY_TOKEN>'
    stack_name: '<STACK_NAME>'
    org_name: '<ORG_NAME>'

  tasks:
    - name: Create a Grafana Cloud stack
      grafana.grafana.cloud_stack:
        name: '{{ stack_name }}'
        stack_slug: '{{ stack_name }}'
        cloud_api_key: '{{ grafana_cloud_api_key }}'
        org_slug: '{{ org_name }}'
        delete_protection: true
        state: present
      register: stack_result

    - name: Display stack URL
      debug:
        msg: 'Stack created at: {{ stack_result.url }}'
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<CLOUD_ACCESS_POLICY_TOKEN>`_: Grafana Cloud 포털에서 생성한 Cloud 액세스 정책의 토큰입니다.
- _`<STACK_NAME>`_: 스택의 이름입니다.
- _`<ORG_NAME>`_: Grafana Cloud의 조직 이름입니다.

플레이북은 스택 생성 결과를 등록하고 이후 리소스 관리에 필요한 스택 URL을 표시합니다.

## Grafana 스택에서 API 키 생성하기

Grafana 스택에서 API 키를 생성합니다. 데이터 소스, 폴더, 대시보드를 생성하도록 Ansible을 설정하려면 이 키가 필요합니다.

1. Grafana Cloud 인스턴스에 로그인합니다.
2. **Administration**을 클릭하고 **API keys**를 선택합니다.
3. **Add API key**를 클릭합니다.
4. **Key name**에 API 키의 이름을 입력합니다.
5. **Role**에서 **Admin** 또는 **Editor**를 선택하여 이 API 키에 역할을 연결합니다.
6. **Copy**를 클릭하여 나중에 사용할 수 있도록 저장합니다.

## 플레이북으로 리소스 추가하기

### 데이터 소스 추가하기

다음 단계에서는 InfluxDB 데이터 소스를 사용합니다. 필수 인수는 선택한 데이터 소스 유형에 따라 다릅니다.

`data-source.yml` 파일을 생성합니다.

```yaml
- name: Add/Update data source
  connection: local
  hosts: localhost

  vars:
    grafana_url: 'https://<STACK_NAME>.grafana.net'
    grafana_api_key: '<GRAFANA_API_KEY>'
    data_source_config:
      name: '<DATA_SOURCE_NAME>'
      type: 'influxdb'
      url: '<DATA_SOURCE_URL>'
      user: '<USERNAME>'
      secureJsonData:
        password: '<PASSWORD>'
      database: '<DATABASE_NAME>'
      uid: '<UID>'
      access: 'proxy'

  tasks:
    - name: Create/Update Data source
      grafana.grafana.datasource:
        dataSource: '{{ data_source_config }}'
        grafana_url: '{{ grafana_url }}'
        grafana_api_key: '{{ grafana_api_key }}'
        state: present
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<DATA_SOURCE_NAME>`_: Grafana에 추가할 데이터 소스의 이름입니다.
- _`<DATA_SOURCE_URL>`_: 데이터 소스의 URL입니다.
- _`<USERNAME>`_: 데이터 소스에 인증할 사용자 이름입니다.
- _`<PASSWORD>`_: 데이터 소스에 인증할 비밀번호입니다.
- _`<DATABASE_NAME>`_: 데이터베이스의 이름입니다.
- _`<UID>`_: Grafana에서 사용하는 데이터 소스의 UID입니다.
- _`<STACK_NAME>`_: 스택의 이름입니다.
- _`<GRAFANA_API_KEY>`_: Grafana 인스턴스에서 생성한 API 키입니다.

### 폴더 추가하기

이 플레이북은 [폴더 모듈](https://docs.ansible.com/ansible/latest/collections/grafana/grafana/folder_module.html#ansible-collections-grafana-grafana-folder-module)을 사용하여 Grafana 인스턴스에 폴더를 생성합니다.

`folder.yml` 파일을 생성합니다.

```yaml
- name: Add/Update Folders
  connection: local
  hosts: localhost

vars:
    grafana_url: 'https://<STACK_NAME>.grafana.net'
    grafana_api_key: '<GRAFANA_API_KEY>'
    folders:
      - title: '<FOLDER_NAME>'
        uid: '<UID>'

  tasks:
    - name: Create/Update a Folder in Grafana
      grafana.grafana.folder:
        title: '{{ item.title }}'
        uid: '{{ item.uid }}'
        grafana_url: '{{ grafana_url }}'
        grafana_api_key: '{{ grafana_api_key }}'
        state: present
      loop: '{{ folders }}'
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<FOLDER_NAME>`_: Grafana에 추가할 폴더의 이름입니다.
- _`<UID>`_: Grafana에서 사용하는 폴더의 UID입니다.
- _`<STACK_NAME>`_: 스택의 이름입니다.
- _`<GRAFANA_API_KEY>`_: Grafana 인스턴스에서 생성한 API 키입니다.

### 폴더에 대시보드 추가하기

이 플레이북은 `dashboards_path`에서 참조하는 폴더의 대시보드 JSON 소스 코드 파일을 순회하면서 [대시보드 모듈](https://docs.ansible.com/ansible/latest/collections/grafana/grafana/dashboard_module.html#ansible-collections-grafana-grafana-dashboard-module)을 사용하여 Grafana 인스턴스에 추가합니다.

`dashboard.yml` 파일을 생성합니다.

```yaml
- name: Add/Update Dashboards
  connection: local
  hosts: localhost

  vars:
    grafana_url: 'https://<STACK_NAME>.grafana.net'
    grafana_api_key: '<GRAFANA_API_KEY>'
    dashboards_path: '<PATH_TO_DASHBOARD_FILES>' # Example "./dashboards"

  tasks:
    - name: Find dashboard files
      find:
        paths: '{{ dashboards_path }}'
        file_type: file
        recurse: true
        patterns: '*.json'
      register: files_matched
      no_log: true

    - name: Create list of dashboard file names
      set_fact:
        dashboard_file_names: '{{ dashboard_file_names | default([]) + [item.path] }}'
      loop: '{{ files_matched.files }}'
      no_log: true

    - name: Create/Update a dashboard
      grafana.grafana.dashboard:
        dashboard: "{{ lookup('ansible.builtin.file', item) }}"
        grafana_url: '{{ grafana_url }}'
        grafana_api_key: '{{ grafana_api_key }}'
        state: present
      loop: '{{ dashboard_file_names }}'
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<PATH_TO_DASHBOARD_FILES>`_: 대시보드 JSON 소스 코드 파일이 있는 폴더의 경로입니다.
- _`<STACK_NAME>`_: 스택의 이름입니다.
- _`<GRAFANA_API_KEY>`_: Grafana 인스턴스에서 생성한 API 키입니다.

## Ansible 플레이북 실행하기

터미널에서 모든 Ansible 플레이북이 있는 디렉터리로 이동하여 다음 명령을 실행합니다.

Grafana Cloud 스택을 생성합니다.

```sh
ansible-playbook cloud-stack.yml
```

Grafana 스택에 데이터 소스를 추가합니다.

```sh
ansible-playbook data-source.yml
```

Grafana 스택에 폴더를 추가합니다.

```sh
ansible-playbook folder.yml
```

Grafana 스택의 폴더에 대시보드를 추가합니다.

```sh
ansible-playbook dashboard.yml
```

## 설정 검증하기

Ansible 플레이북을 실행한 후 다음을 확인할 수 있습니다.

- 새 Grafana Cloud 스택이 생성되어 Cloud Portal에 표시됩니다.

    [Image: Cloud Portal](https://grafana.com/static/img/docs/grafana-cloud/terraform/cloud_portal_tf.png)

- 새 데이터 소스(이 예제에서는 InfluxDB)가 Grafana 스택에 표시됩니다.

    [Image: InfluxDB 데이터 소스](https://grafana.com/media/docs/grafana-cloud/screenshot-influxdb_datasource_tf.png)

- 새 폴더를 Grafana 스택에서 사용할 수 있습니다. 다음 이미지에서는 `Demos`라는 폴더가 추가되었습니다.

    [Image: 폴더](https://grafana.com/media/docs/grafana-cloud/screenshot-folder_tf.png)

- 새 대시보드가 Grafana 스택에 표시됩니다. 다음 이미지에서는 `InfluxDB Cloud Demos`라는 대시보드가 "Demos" 폴더 안에 생성되었습니다.

    [Image: InfluxDB 대시보드](https://grafana.com/static/img/docs/grafana-cloud/terraform/influxdb_dashboard_tf.png)

## 다음 단계

Ansible로 Grafana Cloud 스택과 함께 데이터 소스, 폴더, 대시보드를 성공적으로 생성했습니다. 이제 Grafana 인프라가 코드를 통해 관리됩니다.

코드형 인프라로 Grafana를 관리하는 방법을 더 알아보려면 다음을 참고하세요.

- [Grafana Ansible 컬렉션 문서](https://docs.ansible.com/ansible/latest/collections/grafana/grafana/)
- [Ansible 플레이북 모범 사례](https://docs.ansible.com/ansible/latest/user_guide/playbooks_best_practices.html)
- [Grafana API 문서](../../../developer-resources/api-reference/http-api/index.md)
- [Grafana Cloud API 문서](https://grafana.com/docs/grafana-cloud/developer-resources/api-reference/)
- [Terraform을 사용하는 코드형 인프라](../../terraform/index.md)
