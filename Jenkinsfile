pipeline {
    agent any

    environment {
        PROJECT_NAME = "omnimemory-ai"
        DOCKER_COMPOSE_DEV = "docker-compose.dev.yml"
        DOCKER_COMPOSE_PROD = "docker-compose.prod.yml"
    }

    stages {

        stage('Checkout Code') {
            steps {
                git branch: 'main',
                    url: 'https://github.com/ufuos/omnimemory-ai.git'
            }
        }

        stage('Backend Tests') {
            steps {
                sh '''
                docker compose -f $DOCKER_COMPOSE_DEV run backend \
                python manage.py test
                '''
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                docker compose -f $DOCKER_COMPOSE_DEV build
                '''
            }
        }

        stage('Deploy to Production') {
            when {
                branch 'main'
            }
            steps {
                sh '''
                docker compose -f $DOCKER_COMPOSE_PROD down
                docker compose -f $DOCKER_COMPOSE_PROD up -d --build
                '''
            }
        }
    }

    post {
        success {
            echo '✅ omnimemory-ai deployed successfully!'
        }
        failure {
            echo '❌ Deployment failed. Check logs.'
        }
    }
}
