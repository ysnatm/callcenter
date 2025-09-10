
import { Routes } from '@angular/router';
import { YasinFormComponent } from './yasin-form.component';

import { CustomerListComponent } from './customer-list.component';
import { CallListComponent } from './call-list.component';
import { CustomerFormComponent } from './customer-form.component';
import { CallFormComponent } from './call-form.component';
import { LoginComponent } from './login.component';


export const routes: Routes = [
	{ path: 'login', component: LoginComponent },
	{ path: '', redirectTo: 'login', pathMatch: 'full' },
	{ path: 'customers', component: CustomerListComponent },
	{ path: 'calls', component: CallListComponent },
	{ path: 'add-customer', component: CustomerFormComponent },
		{ path: 'add-call', component: CallFormComponent },
		{ path: 'yasin', component: YasinFormComponent }
	];
