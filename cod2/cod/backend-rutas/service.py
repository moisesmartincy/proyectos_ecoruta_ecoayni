class GamlpService:
    def __init__(self, repository):
        self.repo = repository

    def get_all_routes(self):
        return {"rutas": self.repo.get_rutas()}
